const router=require("express").Router();
const SoilTest = require("../../models/Thisaravi/SoilTest");
const Laboratory = require("../../models/Oshini/lab_account/labAccount");
const LabReport = require("../../models/Oshini/test_requests/labReport");

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const exactText = (value) => new RegExp(`^${escapeRegExp(value)}$`, 'i');

const buildLabLocationQuery = (district, city) => ({
    city: exactText(city),
    $or: [
        { state: exactText(district) },
        { district: exactText(district) }
    ]
});

//add
router.post("/add", async (req, res) => {
    try {
        const { soilTestType, cropType, date, district, city, laboratory } = req.body;

        const laboratories = await Laboratory.find(buildLabLocationQuery(district, city));

        if (laboratories.length === 0) {
            return res.status(400).json({ error: "No laboratories found in the specified district and city." });
        }

        const selectedLaboratory = laboratory
            ? laboratories.find((lab) => lab._id.toString() === laboratory) || laboratories[0]
            : laboratories[0];

        const newSoilTest = new SoilTest({
            soilTestType,
            cropType,
            date,
            district,
            city,
            laboratory: selectedLaboratory._id,
            status: "pending"
        });

        await newSoilTest.save();

        res.json("Soil Testing Request Added");
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

router.get("/cities/:district", async (req, res) => {
    try {
        const { district } = req.params;
        const cities = await Laboratory.distinct("city", {
            $or: [
                { state: exactText(district) },
                { district: exactText(district) }
            ]
        });
        res.json(cities);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

router.get("/laboratories/:district/:city", async (req, res) => {
    try {
        const { district, city } = req.params;
        const laboratories = await Laboratory.find(buildLabLocationQuery(district, city));
        res.json(laboratories);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

//update
router.put("/update/:requestID", async (req, res) => {
    try {
        const { requestID } = req.params;
        const { soilTestType, cropType, date,district,city,laboratory } = req.body;

        const updatedRequest = await SoilTest.findByIdAndUpdate(requestID, {
            soilTestType,
            cropType,
            date,
            district,
            city,
            laboratory
        });

        res.json("Soil Testing Request Updated");
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Get resolved requests
router.get("/getResolvedRequests", async (req, res) => {
    try {
        const resolvedRequests = await SoilTest.find({ status: "completed" }).lean();
        const requestsWithReports = await Promise.all(resolvedRequests.map(async (request) => {
            const report = await LabReport.findOne({ requestID: request._id }).sort({ _id: -1 }).lean();
            return {
                ...request,
                report
            };
        }));

        res.json(requestsWithReports);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

//delete
router.delete("/delete/:requestID", async (req, res) => {
    try {
        const { requestID } = req.params;

        await SoilTest.findByIdAndDelete(requestID);

        res.json("Soil Testing Request Deleted");
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

//Get
router.get("/get/:requestID", async (req, res) => {
    try {
        const { requestID } = req.params;
        const soilTest = await SoilTest.findById(requestID);
        res.json(soilTest);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

router.get("/getPendingRequests", async (req, res) => {
    try {
        const pendingRequests = await SoilTest.find({ status: "pending" });
        res.json(pendingRequests);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

module.exports= router;
