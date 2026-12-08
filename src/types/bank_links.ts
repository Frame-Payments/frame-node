export type BankLinkStatus = 'pending' | 'verified';

/**
 * A bank an account linked through the Connector. Holds no account numbers.
 * Once the bank is verified and numbers are fetched, Frame creates the ACH
 * payment method and sets `payment_method_id`.
 */
export interface BankLink {
  id: string;
  object: 'bank_link';
  account_id: string;
  /** Set once the bank is verified and the ACH payment method exists. */
  payment_method_id: string | null;
  status: BankLinkStatus;
  institution_name: string | null;
  last_four: string | null;
  created: number;
  updated: number;
  livemode: boolean;
}

export interface CreateBankLinkParams {
  account: string;
  /** Connection id from the Connector `onExitSuccess` metadata. */
  connection_id: string;
}

export interface BankLinkSession {
  session_token: string;
  connector_id: string;
  /** Unix timestamp when the session token expires. */
  expires_at: number;
  /**
   * Connection to reconnect. `null` for a new link. When set, the client opens
   * the Connector in reconnect mode with this id and does not create a bank link.
   */
  connection_id: string | null;
}

export interface CreateBankLinkSessionParams {
  /** Bank link to reconnect. Omit to link a new bank. */
  bank_link?: string;
}
