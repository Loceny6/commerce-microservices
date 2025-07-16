/* eslint-disable @typescript-eslint/no-explicit-any */
import {Request, Response} from "express";
import {ProductApiClient} from "@/infrastructure/http/ProductApiClient.ts";
import {SaleApiClient} from "@/infrastructure/http/SaleApiClient.ts";
import {GenerateSalesReport} from "@/application/usecases/GenerateSalesReport.ts";
import {errorResponse, successResponse} from "@/interface/utils/api-response.utils.ts";

export async function generateSalesReportController(
    req: Request,
    res: Response
) {
    const productClient = new ProductApiClient();
    const saleClient = new SaleApiClient()
    const uc = new GenerateSalesReport(saleClient, productClient);

    const path = req.originalUrl;
    const {start, end} = req.query;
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
        const report = await uc.execute(startDate, endDate);
        return res
            .status(200)
            .json(successResponse(path, report, "Rapport généré avec succès"));
    } catch (error: any) {
        return res
            .status(500)
            .json(errorResponse(path, "Erreur serveur", 500, error.message));
    }
}