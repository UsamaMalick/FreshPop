import BaseEntity from "./BaseEntity";

export default interface Template extends BaseEntity {
  name: string;
  body: string;
  accountType: 'facebook' | 'twitter' | 'instagram' | 'pinterest' | 'linkedin';
}
