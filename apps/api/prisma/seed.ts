import { PrismaClient, PropertyType, Operation } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { id: 'demo-tenant' },
    update: {},
    create: {
      id: 'demo-tenant',
      name: 'Imobiliária Demo Beltrão',
      zapiInstance: null,
      zapiToken: null,
    },
  });
  console.log(`✓ Tenant: ${tenant.name}`);

  await prisma.property.deleteMany({ where: { tenantId: tenant.id } });

  const photo = (n: number) => `https://picsum.photos/seed/imobia${n}/800/600`;

  const properties = [
    // APARTAMENTOS VENDA (10)
    { code: 'AP-001', title: 'Apartamento 2 quartos no Centro', description: 'Apto bem localizado no centro de Francisco Beltrão, com 2 dormitórios, sala ampla, cozinha planejada. Próximo a comércio, bancos e supermercados.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 285000, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 68, neighborhood: 'Centro', city: 'Francisco Beltrão', state: 'PR', amenities: ['elevador', 'portaria'] },
    { code: 'AP-002', title: 'Apartamento 3 quartos com suíte - Cango', description: '3 dormitórios sendo 1 suíte, sacada com churrasqueira, 2 vagas de garagem. Prédio com piscina e academia.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 480000, bedrooms: 3, bathrooms: 2, parkingSpots: 2, areaM2: 95, neighborhood: 'Cango', city: 'Francisco Beltrão', state: 'PR', amenities: ['piscina', 'academia', 'churrasqueira', 'elevador'] },
    { code: 'AP-003', title: 'Apto 2 quartos - Industrial', description: 'Apartamento térreo, 2 quartos, cozinha americana, ótimo para primeiro imóvel. Aceita financiamento.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 198000, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 58, neighborhood: 'Industrial', city: 'Francisco Beltrão', state: 'PR', amenities: ['portaria'] },
    { code: 'AP-004', title: 'Cobertura duplex 3 suítes - São Cristóvão', description: 'Cobertura duplex de alto padrão, 3 suítes, piscina privativa, churrasqueira, 3 vagas. Vista panorâmica.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 1200000, bedrooms: 3, bathrooms: 4, parkingSpots: 3, areaM2: 220, neighborhood: 'São Cristóvão', city: 'Francisco Beltrão', state: 'PR', amenities: ['piscina privativa', 'churrasqueira', 'elevador', 'portaria 24h', 'cobertura'] },
    { code: 'AP-005', title: 'Apto 1 quarto reformado - Centro', description: 'Studio/1 quarto totalmente reformado, mobiliado, pronto para morar. Ideal para investidor.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 165000, bedrooms: 1, bathrooms: 1, parkingSpots: 0, areaM2: 42, neighborhood: 'Centro', city: 'Francisco Beltrão', state: 'PR', amenities: ['mobiliado', 'reformado'] },
    { code: 'AP-006', title: 'Apartamento 3 quartos - Jardim Itália', description: '3 dormitórios, sala dois ambientes, varanda gourmet. Condomínio com salão de festas e playground.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 395000, bedrooms: 3, bathrooms: 2, parkingSpots: 2, areaM2: 88, neighborhood: 'Jardim Itália', city: 'Pato Branco', state: 'PR', amenities: ['varanda gourmet', 'salão de festas', 'playground', 'elevador'] },
    { code: 'AP-007', title: 'Apto 2 quartos - Alvorada', description: '2 dormitórios, área de serviço separada, vaga coberta. Bairro tranquilo, perto de escola e mercado.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 245000, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 64, neighborhood: 'Alvorada', city: 'Francisco Beltrão', state: 'PR', amenities: ['vaga coberta', 'área de serviço'] },
    { code: 'AP-008', title: 'Apartamento alto padrão 3 suítes - Centro', description: '3 suítes, lavabo, cozinha planejada, sacada ampla. Prédio novo com piscina, sauna, espaço gourmet.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 780000, bedrooms: 3, bathrooms: 4, parkingSpots: 2, areaM2: 145, neighborhood: 'Centro', city: 'Pato Branco', state: 'PR', amenities: ['piscina', 'sauna', 'espaço gourmet', 'elevador', 'portaria 24h', 'academia'] },
    { code: 'AP-009', title: 'Apto 2 quartos pet friendly - Vila Nova', description: 'Apartamento que aceita pets, 2 dormitórios, varanda, condomínio com área pet.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 310000, bedrooms: 2, bathrooms: 2, parkingSpots: 1, areaM2: 72, neighborhood: 'Vila Nova', city: 'Francisco Beltrão', state: 'PR', amenities: ['pet friendly', 'varanda', 'área pet'] },
    { code: 'AP-010', title: 'Apto 3 quartos - Bortot', description: '3 dormitórios sendo 1 suíte, sala ampla, dependência de empregada. Imóvel para reforma, preço justo.', type: PropertyType.APARTMENT, operation: Operation.SALE, price: 350000, bedrooms: 3, bathrooms: 2, parkingSpots: 1, areaM2: 110, neighborhood: 'Bortot', city: 'Francisco Beltrão', state: 'PR', amenities: ['dependência empregada'] },
    // APARTAMENTOS ALUGUEL (8)
    { code: 'AP-011', title: 'Apto 2 quartos pra alugar - Centro', description: '2 dormitórios, semi-mobiliado (cozinha e armários). Próximo à praça central.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 1500, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 60, neighborhood: 'Centro', city: 'Francisco Beltrão', state: 'PR', amenities: ['semi-mobiliado', 'elevador'] },
    { code: 'AP-012', title: 'Apto 3 quartos pra alugar - Cango', description: '3 dormitórios, sacada com churrasqueira, 2 vagas. Condomínio com lazer completo.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 2400, bedrooms: 3, bathrooms: 2, parkingSpots: 2, areaM2: 90, neighborhood: 'Cango', city: 'Francisco Beltrão', state: 'PR', amenities: ['piscina', 'churrasqueira', 'academia', 'elevador'] },
    { code: 'AP-013', title: 'Apto 1 quarto mobiliado - Centro', description: 'Mobiliado completo, 1 quarto, ideal para solteiro ou casal sem filhos. Inclui internet e água.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 1200, bedrooms: 1, bathrooms: 1, parkingSpots: 0, areaM2: 38, neighborhood: 'Centro', city: 'Francisco Beltrão', state: 'PR', amenities: ['mobiliado', 'internet inclusa'] },
    { code: 'AP-014', title: 'Apto 2 quartos - Pinheirinho', description: '2 dormitórios, sala, cozinha, área de serviço. Bairro residencial calmo.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 1300, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 55, neighborhood: 'Pinheirinho', city: 'Francisco Beltrão', state: 'PR', amenities: [] },
    { code: 'AP-015', title: 'Apartamento alto padrão pra alugar - São Cristóvão', description: '3 suítes, varanda gourmet, 2 vagas, prédio com piscina aquecida e academia 24h.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 4500, bedrooms: 3, bathrooms: 4, parkingSpots: 2, areaM2: 140, neighborhood: 'São Cristóvão', city: 'Francisco Beltrão', state: 'PR', amenities: ['piscina aquecida', 'academia 24h', 'varanda gourmet', 'portaria 24h'] },
    { code: 'AP-016', title: 'Apto 2 quartos pet friendly - Vila Nova', description: '2 dormitórios, aceita pet pequeno e médio, com sacada.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 1700, bedrooms: 2, bathrooms: 2, parkingSpots: 1, areaM2: 70, neighborhood: 'Vila Nova', city: 'Francisco Beltrão', state: 'PR', amenities: ['pet friendly', 'sacada'] },
    { code: 'AP-017', title: 'Apto 3 quartos - La Salle', description: '3 dormitórios, suíte, 2 vagas, próximo a colégios e supermercado.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 2100, bedrooms: 3, bathrooms: 2, parkingSpots: 2, areaM2: 85, neighborhood: 'La Salle', city: 'Pato Branco', state: 'PR', amenities: ['elevador', 'portaria'] },
    { code: 'AP-018', title: 'Apto 2 quartos - Industrial', description: '2 quartos, cozinha planejada, vaga coberta. Aluguel com valor de condomínio incluso.', type: PropertyType.APARTMENT, operation: Operation.RENT, price: 1100, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 56, neighborhood: 'Industrial', city: 'Francisco Beltrão', state: 'PR', amenities: ['cozinha planejada'] },
    // CASAS VENDA (5)
    { code: 'CA-001', title: 'Casa 3 quartos com quintal - Alvorada', description: 'Casa térrea, 3 dormitórios sendo 1 suíte, quintal amplo, garagem para 2 carros. Lote de 360m².', type: PropertyType.HOUSE, operation: Operation.SALE, price: 420000, bedrooms: 3, bathrooms: 2, parkingSpots: 2, areaM2: 180, neighborhood: 'Alvorada', city: 'Francisco Beltrão', state: 'PR', amenities: ['quintal', 'churrasqueira', 'lote 360m²'] },
    { code: 'CA-002', title: 'Sobrado 4 quartos - Cango', description: 'Sobrado com 4 dormitórios sendo 2 suítes, sala dois ambientes, cozinha planejada, edícula nos fundos.', type: PropertyType.HOUSE, operation: Operation.SALE, price: 680000, bedrooms: 4, bathrooms: 3, parkingSpots: 3, areaM2: 260, neighborhood: 'Cango', city: 'Francisco Beltrão', state: 'PR', amenities: ['sobrado', 'edícula', 'churrasqueira', 'cozinha planejada'] },
    { code: 'CA-003', title: 'Casa 2 quartos - Industrial', description: 'Casa simples, 2 quartos, quintal, ideal para primeira moradia. Aceita financiamento.', type: PropertyType.HOUSE, operation: Operation.SALE, price: 220000, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 80, neighborhood: 'Industrial', city: 'Francisco Beltrão', state: 'PR', amenities: ['quintal'] },
    { code: 'CA-004', title: 'Casa alto padrão 4 suítes - Jardim Itália', description: 'Casa de alto padrão em condomínio fechado, 4 suítes, piscina, churrasqueira, escritório, lavanderia.', type: PropertyType.HOUSE, operation: Operation.SALE, price: 1150000, bedrooms: 4, bathrooms: 5, parkingSpots: 4, areaM2: 340, neighborhood: 'Jardim Itália', city: 'Pato Branco', state: 'PR', amenities: ['piscina', 'churrasqueira', 'condomínio fechado', 'escritório', 'portaria 24h'] },
    { code: 'CA-005', title: 'Casa 3 quartos - Pinheirinho', description: 'Casa de esquina, 3 quartos, garagem coberta, área de festas com churrasqueira.', type: PropertyType.HOUSE, operation: Operation.SALE, price: 385000, bedrooms: 3, bathrooms: 2, parkingSpots: 2, areaM2: 160, neighborhood: 'Pinheirinho', city: 'Francisco Beltrão', state: 'PR', amenities: ['esquina', 'churrasqueira', 'garagem coberta'] },
    // CASAS ALUGUEL (3)
    { code: 'CA-006', title: 'Casa 3 quartos pra alugar - Alvorada', description: 'Casa térrea, 3 quartos, quintal, garagem para 2 carros. Bairro residencial.', type: PropertyType.HOUSE, operation: Operation.RENT, price: 2200, bedrooms: 3, bathrooms: 2, parkingSpots: 2, areaM2: 150, neighborhood: 'Alvorada', city: 'Francisco Beltrão', state: 'PR', amenities: ['quintal', 'churrasqueira'] },
    { code: 'CA-007', title: 'Casa 2 quartos pra alugar - Industrial', description: 'Casa pequena, 2 quartos, garagem para 1 carro, quintal nos fundos.', type: PropertyType.HOUSE, operation: Operation.RENT, price: 1400, bedrooms: 2, bathrooms: 1, parkingSpots: 1, areaM2: 75, neighborhood: 'Industrial', city: 'Francisco Beltrão', state: 'PR', amenities: ['quintal'] },
    { code: 'CA-008', title: 'Casa em condomínio 4 quartos - Jardim Itália', description: '4 quartos sendo 3 suítes, piscina privativa, churrasqueira. Condomínio fechado com segurança.', type: PropertyType.HOUSE, operation: Operation.RENT, price: 5500, bedrooms: 4, bathrooms: 4, parkingSpots: 3, areaM2: 280, neighborhood: 'Jardim Itália', city: 'Pato Branco', state: 'PR', amenities: ['piscina privativa', 'churrasqueira', 'condomínio fechado', 'portaria 24h'] },
    // STUDIOS (2)
    { code: 'ST-001', title: 'Studio mobiliado pra alugar - Centro', description: 'Studio compacto e moderno, totalmente mobiliado e equipado. Ideal para estudante ou solteiro.', type: PropertyType.STUDIO, operation: Operation.RENT, price: 950, bedrooms: 1, bathrooms: 1, parkingSpots: 0, areaM2: 28, neighborhood: 'Centro', city: 'Francisco Beltrão', state: 'PR', amenities: ['mobiliado', 'equipado'] },
    { code: 'ST-002', title: 'Studio pra alugar - La Salle', description: 'Studio integrado, sem mobília, com vaga de garagem. Próximo a universidades.', type: PropertyType.STUDIO, operation: Operation.RENT, price: 800, bedrooms: 1, bathrooms: 1, parkingSpots: 1, areaM2: 32, neighborhood: 'La Salle', city: 'Pato Branco', state: 'PR', amenities: ['vaga garagem'] },
    // COMERCIAIS (2)
    { code: 'CO-001', title: 'Sala comercial 80m² - Centro', description: 'Sala comercial em prédio comercial no centro. Recepção, 2 ambientes, copa e banheiro. Ideal para escritório.', type: PropertyType.COMMERCIAL, operation: Operation.SALE, price: 380000, bedrooms: 0, bathrooms: 1, parkingSpots: 1, areaM2: 80, neighborhood: 'Centro', city: 'Francisco Beltrão', state: 'PR', amenities: ['elevador', 'recepção', 'estacionamento'] },
    { code: 'CO-002', title: 'Loja térrea pra alugar - Centro', description: 'Loja com vitrine, 120m², 2 banheiros, mezanino. Excelente fluxo de pedestres.', type: PropertyType.COMMERCIAL, operation: Operation.RENT, price: 4200, bedrooms: 0, bathrooms: 2, parkingSpots: 0, areaM2: 120, neighborhood: 'Centro', city: 'Francisco Beltrão', state: 'PR', amenities: ['vitrine', 'mezanino', 'rua movimentada'] },
  ];

  for (let i = 0; i < properties.length; i++) {
    const p = properties[i];
    await prisma.property.create({
      data: {
        ...p,
        tenantId: tenant.id,
        photos: [photo(i + 1), photo(i + 100), photo(i + 200)],
      },
    });
  }
  console.log(`✓ ${properties.length} imóveis criados`);

  await prisma.user.upsert({
    where: { email: 'corretor@demo.com' },
    update: {},
    create: { tenantId: tenant.id, email: 'corretor@demo.com', name: 'João Corretor', role: 'AGENT' },
  });
  console.log('✓ Usuário corretor demo criado');
  console.log('\n✅ Seed concluído!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
