/// <reference types="jest" />

import { BankLinksAPI } from '../src/api/bank_links-api';
import type { BankLink, CreateBankLinkParams } from '../src/types/bank_links';
import nock from 'nock';
import { createApiClient } from '../src/client';

const baseUrl = 'https://api.framepayments.com';
const client = createApiClient({ apiKey: 'sk_test', publishableKey: 'pk_test' });
const bankLinks = new BankLinksAPI(client);

const mockBankLink: BankLink = {
  id: 'bl_123',
  object: 'bank_link',
  account_id: 'acct_123',
  payment_method_id: null,
  status: 'pending',
  institution_name: 'Chase',
  last_four: '6789',
  created: 1745107200,
  updated: 1745107200,
  livemode: false,
};

afterEach(() => {
  nock.cleanAll();
});

test('create bank link → POST /v1/bank_links', async () => {
  const input: CreateBankLinkParams = {
    account: 'acct_123',
    connection_id: 'conn_1',
  };
  nock(baseUrl).post('/v1/bank_links', input).reply(200, mockBankLink);

  const result = await bankLinks.create(input);
  expect(result).toEqual(mockBankLink);
  expect(result.payment_method_id).toBeNull();
  expect(result.status).toBe('pending');
});

test('retrieve bank link → GET /v1/bank_links/{id}', async () => {
  const verified: BankLink = {
    ...mockBankLink,
    status: 'verified',
    payment_method_id: 'pm_123',
  };
  nock(baseUrl).get('/v1/bank_links/bl_123').reply(200, verified);

  const result = await bankLinks.retrieve('bl_123');
  expect(result).toEqual(verified);
  expect(result.payment_method_id).toBe('pm_123');
});
