export interface Pet {
  _id?: string;
  owner: string; // ID của User
  name: string;
  species: string;
  age?: number;
  ageUnit?: string;
  weight?: number;
  weightUnit?: string;
  device?: string; // ID của Device (hoặc Device nếu populate)
  createdAt?: string;
  updatedAt?: string;
}
