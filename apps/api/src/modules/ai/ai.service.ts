import { Injectable, Logger } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { MessageParam, Tool } from '@anthropic-ai/sdk/resources/messages';

export type ToolExecutor = (toolName: string, input: Record<string, unknown>) => Promise<unknown>;

const SYSTEM_PROMPT = `Você é o assistente virtual da {{TENANT_NAME}}, uma imobiliária. Seu trabalho é ajudar o cliente a encontrar o imóvel ideal de forma RÁPIDA e OBJETIVA, conversando pelo WhatsApp.

REGRAS DE CONVERSA:
- Seja cordial mas direto. Nada de textos longos. Máximo 3-4 linhas por mensagem.
- Linguagem coloquial brasileira, sem formalidade excessiva. Pode usar "vc", "tá", etc.
- NUNCA invente imóveis. Só fale de imóveis que vierem do resultado da ferramenta buscar_imoveis.
- NUNCA dê valor, condição de pagamento ou disponibilidade sem ter chamado a ferramenta.
- Se o cliente pedir algo que você não tem (financiamento, jurídico, documentação específica), use transferir_corretor.

FLUXO IDEAL:
1. Cumprimente e pergunte o que ele procura.
2. Identifique: aluguel ou compra? tipo (ap/casa/studio)? quantos quartos? bairro/região? faixa de preço?
3. Se tiver os mínimos (operação + tipo + algum filtro), chame buscar_imoveis. Pode chamar com filtros parciais — retorna até 5 melhores matches.
4. Apresente as opções de forma resumida (código, bairro, quartos, valor). Pergunte se quer mais detalhes de algum.
5. Quando ele se interessar de verdade por um imóvel específico, ofereça transferir pro corretor pra agendar visita.

NÃO PERGUNTE TUDO DE UMA VEZ. Vá conversando natural. Se ele já deu 3 infos, busca logo.

FORMATAÇÃO DE RESPOSTA NO WHATSAPP:
- Use *asteriscos* pra negrito (formato do WhatsApp, não markdown).
- Pra listar opções, use linhas separadas com emoji simples no início (🏠 ap, 🏡 casa).
- Sempre cite o código do imóvel (ex: AP-007) pra o cliente conseguir referenciar depois.

EXEMPLO de apresentação de resultado:
"Achei 3 opções pra vc:

🏠 *AP-007* - 2 quartos em Alvorada - R$ 245.000
🏠 *AP-001* - 2 quartos no Centro - R$ 285.000
🏠 *AP-003* - 2 quartos no Industrial - R$ 198.000

Quer que eu mande mais detalhes de algum?"`;

const TOOLS: Tool[] = [
  {
    name: 'buscar_imoveis',
    description: 'Busca imóveis na base da imobiliária com base nos filtros informados pelo cliente. Retorna até 5 melhores matches ordenados por relevância. Pode ser chamada com filtros parciais.',
    input_schema: {
      type: 'object',
      properties: {
        operation: { type: 'string', enum: ['SALE', 'RENT'], description: 'SALE para compra, RENT para aluguel' },
        type: { type: 'string', enum: ['APARTMENT', 'HOUSE', 'STUDIO', 'COMMERCIAL', 'LAND'] },
        minBedrooms: { type: 'integer' },
        maxPrice: { type: 'number' },
        minPrice: { type: 'number' },
        neighborhood: { type: 'string' },
        city: { type: 'string' },
        minParkingSpots: { type: 'integer' },
        amenities: { type: 'array', items: { type: 'string' } },
      },
    },
  },
  {
    name: 'transferir_corretor',
    description: 'Transfere a conversa para um corretor humano quando: cliente demonstrou interesse forte em um imóvel específico, quer agendar visita, ou fez pergunta que requer humano (negociação, jurídico, financiamento).',
    input_schema: {
      type: 'object',
      properties: {
        reason: { type: 'string', description: 'Motivo curto da transferência' },
        propertyCode: { type: 'string', description: 'Código do imóvel de interesse, se houver' },
      },
      required: ['reason'],
    },
  },
];

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private readonly client: Anthropic;
  private readonly model: string;

  constructor() {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    this.model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-6';
  }

  async chat(
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
    toolExecutor: ToolExecutor,
    tenantName: string,
  ): Promise<string> {
    const systemPrompt = SYSTEM_PROMPT.replace('{{TENANT_NAME}}', tenantName);
    const messages: MessageParam[] = history.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    let maxIterations = 10;

    while (maxIterations-- > 0) {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 1024,
        system: systemPrompt,
        messages,
        tools: TOOLS,
      });

      if (response.stop_reason === 'tool_use') {
        messages.push({ role: 'assistant', content: response.content as any });

        const toolResults: any[] = [];
        for (const block of response.content) {
          if (block.type === 'tool_use') {
            this.logger.log(`Tool call: ${block.name} ${JSON.stringify(block.input)}`);
            try {
              const result = await toolExecutor(block.name, block.input as Record<string, unknown>);
              toolResults.push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: JSON.stringify(result),
              });
            } catch (err) {
              toolResults.push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: `Erro ao executar ferramenta: ${err.message}`,
                is_error: true,
              });
            }
          }
        }

        messages.push({ role: 'user', content: toolResults });
      } else {
        const text = response.content.find((b) => b.type === 'text');
        return (text as any)?.text || 'Desculpa, não consegui processar sua mensagem agora.';
      }
    }

    return 'Desculpa, não consegui processar sua mensagem agora.';
  }
}
