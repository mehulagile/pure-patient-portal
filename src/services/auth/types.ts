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
  data?: Record<string, unknown>;
}

export interface IForgotPasswordReq {
  email: string;
}

export interface IForgotPasswordRes {
  message?: string;
  success?: boolean;
}

export interface IResetPasswordReq {
  password?: string;
  resetPasswordToken?: string | undefined | null;
}

export interface IResetPasswordRes {
  message?: string;
  success?: boolean;
}

export interface IVerifyLoginOtpReq {
  email: string;
  otp: string;
  fcmToken: string;
}

export interface IVerifyLoginOtpRes {
  _id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  accessToken?: string;
  patient_id?: string;
}
