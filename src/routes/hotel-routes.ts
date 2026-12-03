import { Router } from "express";
import { Client, Connection, WorkflowExecutionAlreadyStartedError } from "@temporalio/client";
import { config } from "../config.js";
import { HttpError } from "../middleware/error-handler.js";
import { HotelService } from "../services/hotel-service.js";
import type { HotelOffer } from "../types/hotel.js";

export function createHotelRouter(hotelService: HotelService): Router {
  const router = Router();

  router.get("/", async (request, response) => {
    const city = request.query.city;
    if (typeof city !== "string" || city.trim().length === 0) {
      throw new HttpError("The city query parameter is required", 400);
    }
    const minPrice = parsePrice(request.query.minPrice, "minPrice");
    const maxPrice = parsePrice(request.query.maxPrice, "maxPrice");
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new HttpError("minPrice must be less than or equal to maxPrice", 400);
    }

    const connection = await Connection.connect({
      address: config.temporalAddress,
    });
    try {
      const client = new Client({
        connection,
        namespace: config.temporalNamespace,
      });
      const workflowId = `hotel-offers-${city.trim().toLowerCase()}-${Date.now()}`;
      const handle = await client.workflow.start("hotelOfferWorkflow", {
        taskQueue: config.temporalTaskQueue,
        workflowId,
        args: [city.trim().toLowerCase()],
      });
      const offers = await handle.result() as HotelOffer[];
      if (minPrice !== undefined || maxPrice !== undefined) {
        response.json(await hotelService.filterByPrice(city, minPrice, maxPrice));
        return;
      }
      response.json(offers);
    } catch (error) {
      if (error instanceof WorkflowExecutionAlreadyStartedError) {
        throw new HttpError("A hotel offer request is already in progress", 409);
      }
      throw error;
    } finally {
      await connection.close();
    }
  });

  return router;
}

function parsePrice(value: unknown, name: string): number | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(`${name} must be a non-negative number`, 400);
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new HttpError(`${name} must be a non-negative number`, 400);
  }
  return parsed;
}
