import apiInstance from "@/services/apiInstance";
import { IApiSuccess } from "@/utils/types.d";
import {
  ISignInReq,
  ISignInRes,
  IChangePasswordReq,
  IChangePasswordRes,
  IForgotPasswordReq,
  IForgotPasswordRes,
  IResetPasswordReq,
  IResetPasswordRes,
  IVerifyLoginOtpReq,
  IVerifyLoginOtpRes,
} from "./types";

const ApiEndPoints = {
  login: "/auth/login",
  verifyLoginOtp: "/auth/verify-login-otp",
  changePassword: "/users/changePassword",
  forgotPassword: "/users/forgot-password",
  resetPassword: "/users/resetPassword",
};

export const authAPI = {
  login(data: ISignInReq): Promise<IApiSuccess<ISignInRes>> {
    return apiInstance.post(ApiEndPoints.login, data);
  },
  verifyLoginOtp(data: IVerifyLoginOtpReq): Promise<IApiSuccess<IVerifyLoginOtpRes>> {
    return apiInstance.post(ApiEndPoints.verifyLoginOtp, data);
  },
  changePassword(data: IChangePasswordReq): Promise<IApiSuccess<IChangePasswordRes>> {
    return apiInstance.post(ApiEndPoints.changePassword, data);
  },
  forgotPassword(data: IForgotPasswordReq): Promise<IApiSuccess<IForgotPasswordRes>> {
    return apiInstance.post(ApiEndPoints.forgotPassword, data);
  },
  resetPassword(data: IResetPasswordReq): Promise<IApiSuccess<IResetPasswordRes>> {
    return apiInstance.post(ApiEndPoints.resetPassword, data);
  },
};
