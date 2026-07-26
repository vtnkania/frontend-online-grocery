export type StoreAdminRelation = {
  id: string;
  storeId: string;
  store: {
    id: string;
    name: string;
    address?: string;
    type?: string;
  };
};

export type FreshMartUser = {
  id: string;
  name: string | null;
  email: string;
  role: "SUPER_ADMIN" | "STORE_ADMIN" | "CUSTOMER";
  authProvider: "EMAIL" | "GOOGLE" | "GITHUB";
  isVerified: boolean;
  emailVerifiedAt: string | null;
  profileImageUrl: string | null;
  storeAdmins?: StoreAdminRelation[];
};