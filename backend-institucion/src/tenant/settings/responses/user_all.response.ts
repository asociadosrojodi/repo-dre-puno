import { UserResponse } from '../responses/user.response';

export class UserAllResponse {
    page: number;
    pageSize: number;
    total: number;
    users: UserResponse[];
}