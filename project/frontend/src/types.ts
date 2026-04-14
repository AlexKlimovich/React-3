// export type User = {
//   name: string;
//   age: number;
//   email: string;
//   isAdmin: boolean;
//   login: string;
// };

export type User = {
  uuid: string;
  fullName: string;
  username: string;
  address: string;
  website: string;
  organization: string;
};

export type APIResponse<T> = {
  data: T;
};
