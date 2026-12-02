export class Res {
  static success = <T>({
    message,
    data,
  }: {
    message: string;
    data: T;
  }): Response<T> => {
    return {
      success: true,
      message,
      data,
    };
  };

  static data = <T>(data: T): { success: boolean; data: T } => {
    return {
      success: true,
      data,
    };
  };

  error = (message: string): Response<null> => {
    return {
      success: false,
      message,
      data: null,
    };
  };
}

export interface Response<T> {
  success: boolean;
  message?: string;
  data: T | null;
}
