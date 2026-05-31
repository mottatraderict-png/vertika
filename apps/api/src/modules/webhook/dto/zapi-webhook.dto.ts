export interface ZApiWebhookPayload {
  instanceId?: string;
  phone: string;
  body?: string;
  text?: { message?: string };
  type: string;
  fromMe: boolean;
  isNewMsg?: boolean;
  momment?: number;
}
