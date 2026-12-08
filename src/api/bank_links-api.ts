import type { AxiosInstance } from 'axios';
import type { BankLink, CreateBankLinkParams } from '../types/bank_links';
import { maybePublishableKey, type RequestOptions } from '../client';

export class BankLinksAPI {
  constructor(private client: AxiosInstance) {}

  /**
   * Records a bank the account linked, from the connection id the Connector
   * returns on exit. Returns a pending bank link with no payment method yet.
   *
   * Do not pass `{ usePublishableKey: true }` — the backend rejects a
   * publishable key on this endpoint.
   */
  async create(params: CreateBankLinkParams, opts?: RequestOptions): Promise<BankLink> {
    const resp = await this.client.post('/v1/bank_links', params, maybePublishableKey(opts));
    return resp.data;
  }

  /**
   * Retrieves a bank link. Poll after create until `payment_method_id` is set.
   *
   * Do not pass `{ usePublishableKey: true }` — the backend rejects a
   * publishable key on this endpoint.
   */
  async retrieve(id: string, opts?: RequestOptions): Promise<BankLink> {
    const resp = await this.client.get(`/v1/bank_links/${id}`, maybePublishableKey(opts));
    return resp.data;
  }
}
