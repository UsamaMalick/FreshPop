export interface IUsersDao {
  getOne(id: string): Promise<FirebaseFirestore.DocumentData>;
  updateOne(id: string, updates: any): Promise<void>;
}

export interface IUserAccountDetails {
  accounts: {
    twitter: [];
    instagram: [];
    facebook: [];
    facebookPages: [];
  };
}
