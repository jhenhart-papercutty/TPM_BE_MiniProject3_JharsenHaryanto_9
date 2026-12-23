import prisma from "../utils/prismaClient.js";
import { SendSuccess } from "../utils/response.js";

// Stops the request unless the fighter exists and belongs to the logged-in user
const EnsureFighterOwner = async (fighterId, userId) => {
    if (!Number.isInteger(fighterId)) {
        const err = new Error("Invalid fighter ID");
        err.statusCode = 400;
        throw err;
    }

    const fighter = await prisma.fighter.findUnique({ where: { id: fighterId } });
    if (!fighter) {
        const err = new Error("Fighter not found");
        err.statusCode = 404;
        throw err;
    }

    if (fighter.userId !== userId) {
        const err = new Error("You can only modify your own fighters.");
        err.statusCode = 403;
        throw err;
    }
};

export default class FighterController {
    static async GetAll(req, res, next) {
        try {
            const { type } = req.query;
            const where = type && type !== "All" ? { type: { name: type } } : {};

            const fighters = await prisma.fighter.findMany({
                where,
                include: { type: true },
                orderBy: { id: "asc" },
            });

            return SendSuccess(res, 200, "Fighters retrieved", fighters);
        } catch (error) {
            next(error);
        }
    }

    static async GetById(req, res, next) {
        try {
            const searchId = Number(req.params.id);
            if (!Number.isInteger(searchId)) {
                const err = new Error("Invalid fighter ID");
                err.statusCode = 400;
                throw err;
            }

            const fighter = await prisma.fighter.findUnique({
                where: { id: searchId },
                include: { type: true },
            });

            if (!fighter) {
                const err = new Error("Fighter not found");
                err.statusCode = 404;
                throw err;
            }

            return SendSuccess(res, 200, "Fighter retrieved", fighter);
        } catch (error) {
            next(error);
        }
    }

    static async Create(req, res, next) {
        try {
            const { name, hp, atk, sp_atk, typeId } = req.body;

            const newFighter = await prisma.fighter.create({
                data: {
                    name: String(name).trim(),
                    hp: Number(hp),
                    atk: Number(atk),
                    sp_atk,
                    typeId: Number(typeId),
                    userId: req.user.id,
                },
                include: { type: true },
            });

            return SendSuccess(res, 201, "Fighter created", newFighter);
        } catch (error) {
            next(error);
        }
    }

    static async Update(req, res, next) {
        try {
            const searchId = Number(req.params.id);
            await EnsureFighterOwner(searchId, req.user.id);
            const { name, hp, atk, sp_atk, typeId } = req.body;

            const updatedFighter = await prisma.fighter.update({
                where: { id: searchId },
                data: {
                    name: name !== undefined ? String(name).trim() : undefined,
                    hp: hp !== undefined ? Number(hp) : undefined,
                    atk: atk !== undefined ? Number(atk) : undefined,
                    sp_atk,
                    typeId: typeId !== undefined ? Number(typeId) : undefined,
                },
                include: { type: true },
            });

            return SendSuccess(res, 200, "Fighter updated", updatedFighter);
        } catch (error) {
            next(error);
        }
    }

    static async Delete(req, res, next) {
        try {
            const searchId = Number(req.params.id);
            await EnsureFighterOwner(searchId, req.user.id);
            await prisma.fighter.delete({
                where: { id: searchId },
            });

            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}