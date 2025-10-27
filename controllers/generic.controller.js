const db = require("../models");
const { Op } = require("sequelize");

// 🔧 Helper untuk ambil model berdasarkan nama di URL
function getModel(req) {
    const modelName = req.params.model.toLowerCase();
    const modelKey = modelName.charAt(0).toUpperCase() + modelName.slice(1);
    return db[modelKey];
}

// 🧩 READ (GET)
exports.findAll = async (req, res) => {
    try {
        const Model = getModel(req);
        if (!Model) return res.status(400).json({ message: `Model '${req.params.model}' not found.` });

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        const sortBy = req.query.sortBy || "id";
        const sortOrder = req.query.order === "desc" ? "DESC" : "ASC";

        const search = req.query.search || null;
        let where = {};

        // 🔍 Filter search ke semua kolom string
        if (search) {
            const attributes = Object.keys(Model.rawAttributes);
            const stringFields = attributes.filter(
                (attr) => Model.rawAttributes[attr].type.constructor.key === "STRING"
            );

            if (stringFields.length > 0) {
                where = {
                    [Op.or]: stringFields.map((field) => ({
                        [field]: { [Op.like]: `%${search}%` },
                    })),
                };
            }
        }

        const { count, rows } = await Model.findAndCountAll({
            where,
            limit,
            offset,
            order: [[sortBy, sortOrder]],
        });

        res.json({
            message: `${req.params.model} data retrieved successfully.`,
            data: rows,
            pagination: {
                totalItems: count,
                totalPages: Math.ceil(count / limit),
                currentPage: page,
            },
            filters: { search },
        });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error retrieving data." });
    }
};

// ➕ CREATE
exports.create = async (req, res) => {
    try {
        const Model = getModel(req);
        if (!Model) return res.status(400).json({ message: `Model '${req.params.model}' not found.` });

        const item = await Model.create(req.body);
        res.status(201).json({
            message: `${req.params.model} created successfully.`,
            data: item,
        });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error creating data." });
    }
};

// ✏️ UPDATE
exports.update = async (req, res) => {
    try {
        const Model = getModel(req);
        if (!Model) return res.status(400).json({ message: `Model '${req.params.model}' not found.` });

        const id = req.params.id;
        const [updated] = await Model.update(req.body, { where: { id } });

        if (updated) {
            const updatedItem = await Model.findByPk(id);
            return res.json({
                message: `${req.params.model} updated successfully.`,
                data: updatedItem,
            });
        }

        res.status(404).json({ message: `${req.params.model} not found.` });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error updating data." });
    }
};

// ❌ DELETE
exports.delete = async (req, res) => {
    try {
        const Model = getModel(req);
        if (!Model) return res.status(400).json({ message: `Model '${req.params.model}' not found.` });

        const id = req.params.id;
        const deleted = await Model.destroy({ where: { id } });

        if (deleted) {
            return res.json({ message: `${req.params.model} deleted successfully.` });
        }

        res.status(404).json({ message: `${req.params.model} not found.` });
    } catch (err) {
        res.status(500).json({ message: err.message || "Error deleting data." });
    }
};
