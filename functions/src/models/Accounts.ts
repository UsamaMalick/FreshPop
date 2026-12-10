import FacebookAccount from "./accounts/FacebookAccount";
import FacebookPage from "./accounts/FacebookPage";
import InstagramAccount from "./accounts/InstagramAccount";
import TwitterAccount from "./accounts/TwitterAccount";
import LinkedinAccount from "./accounts/LinkedinAccount";
import PinterestAccount from "./accounts/PinterestAccount";

export interface Accounts {
  facebook?: FacebookAccount[];
  facebookPages?: FacebookPage[];
  instagram?: InstagramAccount[];
  twitter?: TwitterAccount[];
  linkedin?: LinkedinAccount[];
  pinterest?: PinterestAccount[];
}
