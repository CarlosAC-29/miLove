import type { Request, Response } from "express";
import { recapsService } from "./recaps.service.js";

export const recapsController = {
  async list(_request: Request, response: Response) {
    response.setHeader("Cache-Control", "no-store");
    return response.json(await recapsService.list());
  },
};
