const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const LabReport = require('../../../models/Oshini/test_requests/labReport');
const TestRequest = require('../../../models/Oshini/test_requests/testRequest');
const SoilTest = require('../../../models/Thisaravi/SoilTest');
router.use("/uploads", express.static("uploads"))

const storage = multer.diskStorage({
  destination: function (req, file, cb){
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb){
    const uniqueSuffix = Date.now()
    cb(null, uniqueSuffix+file.originalname)
  }
})

const upload = multer({storage: storage})

router.post("/upload-files",upload.single("file"),async(req,res)=>{
  try{
    const title=req.body.title;
    const fileName=req.file.filename;
    const requestId = req.body.requestId;

    const testRequest = await TestRequest.findById(requestId);
    const soilTest = testRequest ? null : await SoilTest.findById(requestId);

    if (!testRequest && !soilTest) {
      return res.status(404).json({ status: "error", message: "Request not found" });
    }

    await LabReport.create({requestID: requestId, pdf: fileName, title: title });

    if (soilTest) {
      await SoilTest.findByIdAndUpdate(requestId, { pdfUrl: fileName });
    }

    res.send({status:"ok"});
  } catch(error){
    console.error('Error uploading lab report:', error);
    res.status(500).json({status:"error", message: error.message})
  }

})

router.get("/get-files",async(req,res)=>{
    try{
        LabReport.find({}).then(data=>{
            res.send({status:"ok", data:data});
        });
    }catch(error){}
})

router.get("/request/:requestId", async (req, res) => {
  try {
    const report = await LabReport.findOne({ requestID: req.params.requestId }).sort({ _id: -1 });

    if (!report) {
      return res.status(404).json({ message: "Lab report not found" });
    }

    res.json(report);
  } catch (error) {
    console.error('Error fetching lab report:', error);
    res.status(500).json({ message: "Failed to fetch lab report" });
  }
});

router.get("/get-pdf/:filename", (req, res) => {
  const filePath = path.join(process.cwd(), 'uploads', req.params.filename);
  res.sendFile(filePath, (error) => {
    if (error) {
      console.error('Error sending PDF:', error);
      res.status(404).send('PDF file not found');
    }
  });
});

  
module.exports = router;
