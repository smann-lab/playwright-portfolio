export interface CustomerData {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const validCustomer: Readonly<CustomerData> = {
  firstName: 'John',
  lastName: 'Smith',
  postalCode: '2148',
};
