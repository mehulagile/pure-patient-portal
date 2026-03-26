import apiInstance from "@/services/apiInstance";
import { IApiSuccess } from "@/utils/types.d";
import { ISignInReq, ISignInRes } from "./types";

const ApiEndPoints = {
  login: "/auth/login",
};

export const authAPI = {
  login(data: ISignInReq): Promise<IApiSuccess<ISignInRes>> {
    return apiInstance.post(ApiEndPoints.login, data);
  },
};
