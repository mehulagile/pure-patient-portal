export interface ISignInReq {
  email: string;
  password: string;
  fcmToken?: string;
  user_type?: string;
}

export interface IUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive?: boolean;
  isDelete?: boolean;
  isConcierge?: boolean;
  user_type?: string;
}

export interface ISignInRes {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  accessToken: string;
  pushToken?: string;
  patient_id:string
}

export interface IChangePasswordReq {
  current_password?: string;
  new_password?: string;
}

export interface IChangePasswordRes {
  success?: boolean;
  message?: string;
  data?: any;
}
