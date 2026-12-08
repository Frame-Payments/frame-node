/// <reference types="jest" />
import axios from 'axios';
import nock from 'nock';
import { AccountsAPI } from '../src/api/accounts-api';
import type { Account } from '../src/types/accounts';

const baseUrl = 'https://api.framepayments.com';
const client = axios.create({ baseURL: baseUrl });
const accounts = new AccountsAPI(client);

const mockAccount: Account = {
  id: 'acct_123',
  object: 'account',
  type: 'individual',
  status: 'active',
  external_id: 'ext_123',
  metadata: {},
  profile: null,
  capabilities: [],
  created: 1234567890,
  updated: 1234567890,
  livemode: false,
};

const listResponse = {
  meta: {
    page: 1,
    url: '/v1/accounts',
    has_more: false,
    prev: null,
    next: null,
  },
  data: [mockAccount],
};

test('list accounts', async () => {
  nock(baseUrl).get('/v1/accounts').query({ per_page: 10, page: 1 }).reply(200, listResponse);

  const result = await accounts.list({ per_page: 10, page: 1 });
  expect(result).toEqual(listResponse);
});

test('create account', async () => {
  const input = {
    type: 'individual',
    profile: {
      individual: {
        name: { first_name: 'Jane', last_name: 'Doe' },
        email: 'jane@example.com',
      },
    },
  };

  nock(baseUrl).post('/v1/accounts', input).reply(201, mockAccount);

  const result = await accounts.create(input as any);
  expect(result).toEqual(mockAccount);
});

test('get account', async () => {
  nock(baseUrl).get('/v1/accounts/acct_123').reply(200, mockAccount);

  const result = await accounts.get('acct_123');
  expect(result).toEqual(mockAccount);
});

test('retrieve account', async () => {
  nock(baseUrl).get('/v1/accounts/acct_123').reply(200, mockAccount);

  const result = await accounts.retrieve('acct_123');
  expect(result).toEqual(mockAccount);
});

test('update account', async () => {
  const updates = { metadata: { key: 'value' } };
  const updated = { ...mockAccount, ...updates };

  nock(baseUrl).patch('/v1/accounts/acct_123', updates).reply(200, updated);

  const result = await accounts.update('acct_123', updates as any);
  expect(result).toEqual(updated);
});

test('disable account', async () => {
  nock(baseUrl).delete('/v1/accounts/acct_123').reply(200, mockAccount);

  const result = await accounts.disable('acct_123');
  expect(result).toEqual(mockAccount);
});

test('search accounts', async () => {
  const params = { email: 'jane@example.com' };
  nock(baseUrl).get('/v1/accounts/search').query(params).reply(200, listResponse);

  const result = await accounts.search(params);
  expect(result).toEqual(listResponse);
});

test('get account payment methods — returns the iOS-shape envelope', async () => {
  const mockEnvelope = {
    meta: { page: 1, per_page: 20 },
    data: [{ id: 'pm_123', object: 'payment_method', type: 'card', livemode: false, created: 1234567890 }],
  };
  nock(baseUrl).get('/v1/accounts/acct_123/payment_methods').reply(200, mockEnvelope);

  const result = await accounts.getPaymentMethods('acct_123');
  expect(result).toEqual(mockEnvelope);
  expect(result.data?.[0]?.id).toBe('pm_123');
});

test('restrict account', async () => {
  nock(baseUrl).post('/v1/accounts/acct_123/restrict').reply(200, mockAccount);

  const result = await accounts.restrict('acct_123');
  expect(result).toEqual(mockAccount);
});

test('unrestrict account', async () => {
  nock(baseUrl).post('/v1/accounts/acct_123/unrestrict').reply(200, mockAccount);

  const result = await accounts.unrestrict('acct_123');
  expect(result).toEqual(mockAccount);
});

test('getGeoCompliance → GET /v1/accounts/{id}/geo_compliance', async () => {
  const body = {
    status: 'clear',
    sonar_session_id: 'sonar_1',
    evaluated_at: 1234,
  };
  nock(baseUrl).get('/v1/accounts/acct_123/geo_compliance').reply(200, body);

  const result = await accounts.getGeoCompliance('acct_123');
  expect(result).toEqual(body);
});

test('confirmKycPrefill → POST /v1/accounts/{id}/kyc_prefill/confirm', async () => {
  nock(baseUrl).post('/v1/accounts/acct_123/kyc_prefill/confirm').reply(200, mockAccount);

  const result = await accounts.confirmKycPrefill('acct_123');
  expect(result).toEqual(mockAccount);
});

test('electPayoutMethod → POST /v1/accounts/{id}/elect_payout_method', async () => {
  nock(baseUrl)
    .post('/v1/accounts/acct_123/elect_payout_method', { payment_method_id: 'pm_123' })
    .reply(200, mockAccount);

  const result = await accounts.electPayoutMethod('acct_123', 'pm_123');
  expect(result).toEqual(mockAccount);
});

test('createBankLinkSession → GET /v1/accounts/{id}/bank_link_session', async () => {
  const session = {
    session_token: 'session-token',
    connector_id: 'connector-1',
    expires_at: 1721010605,
    connection_id: null,
  };
  nock(baseUrl).get('/v1/accounts/acct_123/bank_link_session').reply(200, session);

  const result = await accounts.createBankLinkSession('acct_123');
  expect(result).toEqual(session);
  expect(result.connection_id).toBeNull();
});

test('createBankLinkSession with bank_link → reconnect query', async () => {
  const session = {
    session_token: 'session-token',
    connector_id: 'connector-1',
    expires_at: 1721010605,
    connection_id: 'conn_existing',
  };
  nock(baseUrl)
    .get('/v1/accounts/acct_123/bank_link_session')
    .query({ bank_link: 'bl_123' })
    .reply(200, session);

  const result = await accounts.createBankLinkSession('acct_123', { bank_link: 'bl_123' });
  expect(result).toEqual(session);
  expect(result.connection_id).toBe('conn_existing');
});
