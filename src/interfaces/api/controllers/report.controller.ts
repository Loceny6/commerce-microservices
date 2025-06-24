/* eslint-disable @typescript-eslint/no-explicit-any */
import { Request, Response } from "express";
import { generateSalesReport } from "@/application/report/generate-sales-report";
import { PrismaSaleRepository } from "@/infrastructure/prisma/prisma-sale.repository.ts";
import { successResponse, errorResponse } from "../utils/api-response.utils";

const repo = new PrismaSaleRepository();

export async function generateSalesReportController(
  req: Request,
  res: Response
) {
  const path = req.originalUrl;
  const { start, end } = req.query;
  if (!start || !end) {
    return res
      .status(400)
      .json(
        errorResponse(path, "Les paramètres `start` et `end` sont requis.", 400)
      );
  }
  try {
    const startDate = new Date(start as string);
    const endDate = new Date(end as string);
    endDate.setDate(endDate.getDate() + 1);
    endDate.setMilliseconds(endDate.getMilliseconds() - 1);
    const report = await generateSalesReport(startDate, endDate, repo);
    return res
      .status(200)
      .json(successResponse(report, path, "Rapport généré avec succès"));
  } catch (error: any) {
    return res
      .status(500)
      .json(errorResponse(path, "Erreur serveur", 500, error.message));
  }
}
