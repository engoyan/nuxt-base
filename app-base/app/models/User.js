import BaseModel from "#base-model";

export default class User extends BaseModel {
  static entity = "users";

  static fileFields = {
    avatar: "160x160",
  };

  static fields() {
    return {
      id: this.uid(),
      email: this.string(""),
      emailVisibility: this.boolean(false),
      verified: this.boolean(false),
      name: this.string(""),
      avatar: this.string(""),
      avatarUrl: this.string(""),
      created: this.string(""),
      updated: this.string(""),
    };
  }
}
