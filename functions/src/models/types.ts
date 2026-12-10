import { WhereFilterOp, Timestamp } from '@firebase/firestore-types';
import { AxiosError, AxiosResponse } from 'axios';
import * as express from 'express';

export type FilterArray = [string, WhereFilterOp, number | string | string[]];

export type FilterQuery = FilterArray | FilterArray[];

export const isAxiosResponse = (
  response: AxiosResponse<any> | AxiosError<any>
): response is AxiosResponse => {
  return (response as AxiosResponse).status !== undefined;
};

export type CustomRequest = express.Request & {
  rawBody?: Buffer;
};
