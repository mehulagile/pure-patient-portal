import apiInstance from "@/services/apiInstance";
import { IApiSuccess } from "@/utils/types.d";
import { ISignInReq, ISignInRes, IChangePasswordReq, IChangePasswordRes } from "./types";

const ApiEndPoints = {
  login: "/auth/login",
  changePassword: "/users/changePassword",
};

export const authAPI = {
  login(data: ISignInReq): Promise<IApiSuccess<ISignInRes>> {
    return apiInstance.post(ApiEndPoints.login, data);
  },
  changePassword(data: IChangePasswordReq): Promise<IApiSuccess<IChangePasswordRes>> {
    return apiInstance.post(ApiEndPoints.changePassword, data);
  },
};
