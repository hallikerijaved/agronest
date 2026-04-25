const express = require('express');
const router = express.Router();
const TestRequest = require('../../../models/Oshini/test_requests/testRequest');
const SoilTest = require('../../../models/Thisaravi/SoilTest');

const normalizeSoilTestRequest = (request) => ({
  _id: request._id,
  farmerID: request.farmerID || null,
  farmerName: 'Farmer',
  labID: request.laboratory,
  testType: request.soilTestType,
  cropType: request.cropType,
  date: request.date,
  startTime: '-',
  status: request.status,
  source: 'soilTest'
});

const findRequestsForLab = async (labID, status, date) => {
  const testRequestQuery = { labID, status };
  const soilTestQuery = { laboratory: labID, status };

  if (date) {
    testRequestQuery.date = date;
    soilTestQuery.date = date;
  }

  const [testRequests, soilTests] = await Promise.all([
    TestRequest.find(testRequestQuery),
    SoilTest.find(soilTestQuery)
  ]);

  return [
    ...testRequests,
    ...soilTests.map(normalizeSoilTestRequest)
  ];
};

// Route for adding test requests
router.post('/addTestRequest', async (req, res) => {
  try {
    const { farmerID, labID, testType, date, startTime } = req.body;
    
    // Create the test request with uploaded file initialized
    const testRequest = new TestRequest({
      farmerID,
      labID,
      testType,
      date,
      startTime,
      status: "pending"
    });
    
    // Save the test request to the database
    await testRequest.save();

    res.status(201).json({ message: 'Test request added successfully' });
  } catch (error) {
    console.error('Error adding test request:', error);
    res.status(500).json({ message: 'Failed to add test request. Please try again later.' });
  }
});


router.put('/updateTestRequestStatus/:requestID', async (req, res) => {
  try {
    const { requestID } = req.params;
    const { status } = req.body;

    
    await TestRequest.findByIdAndUpdate(requestID, { status: status });

    res.status(200).json({ message: 'Test request status updated successfully' });
  } catch (error) {
    console.error('Error updating test request status:', error);
    res.status(500).json({ message: 'Failed to update test request status. Please try again later.' });
  }
});


router.delete('/deleteTestRequest/:requestID', async (req, res) => {
  try {
    const { requestID } = req.params;

    
    await TestRequest.findByIdAndDelete(requestID);

    res.status(200).json({ message: 'Test request deleted successfully' });
  } catch (error) {
    console.error('Error deleting test request:', error);
    res.status(500).json({ message: 'Failed to delete test request. Please try again later.' });
  }
});


router.get('/retrievePendingTestRequests/:labID/:date', async (req, res) => {
    try {
      const { labID, date } = req.params;
  
      const testRequests = await findRequestsForLab(labID, 'pending', date);
  
      res.status(200).json({ testRequests: testRequests });
    } catch (error) {
      console.error('Error retrieving test requests:', error);
      res.status(500).json({ message: 'Failed to retrieve test requests. Please try again later.' });
    }
  });

  router.get('/retrieveAcceptedTestRequests/:labID', async (req, res) => {
    try {
      const labID = req.params.labID; 

      const testRequests = await findRequestsForLab(labID, 'accepted');
  
      res.status(200).json({ testRequests: testRequests });
    } catch (error) {
      console.error('Error retrieving test requests:', error);
      res.status(500).json({ message: 'Failed to retrieve test requests. Please try again later.' });
    }
  });

  router.get('/retrieveCompletedTestRequests/:labID', async (req, res) => {
    try {
      const labID = req.params.labID; 

      const testRequests = await findRequestsForLab(labID, 'completed');
  
      res.status(200).json({ testRequests: testRequests });
    } catch (error) {
      console.error('Error retrieving test requests:', error);
      res.status(500).json({ message: 'Failed to retrieve test requests. Please try again later.' });
    }
  });

  router.get('/retrievePendingTestRequests/:labID', async (req, res) => {
    try {
      const labID = req.params.labID; 

      const testRequests = await findRequestsForLab(labID, 'pending');
  
      res.status(200).json({ testRequests: testRequests });
    } catch (error) {
      console.error('Error retrieving test requests:', error);
      res.status(500).json({ message: 'Failed to retrieve test requests. Please try again later.' });
    }
});


router.put('/updateStatus/:requestId', async (req, res) => {
    try {
      const { requestId } = req.params;
      const { status } = req.body;
       
      let updatedRequest = await TestRequest.findByIdAndUpdate(
        requestId,
        { status: status },
        { new: true }
      );

      if (!updatedRequest) {
        updatedRequest = await SoilTest.findByIdAndUpdate(
          requestId,
          { status: status },
          { new: true }
        );
      }

      if (!updatedRequest) {
        return res.status(404).json({ message: 'Test request not found' });
      }
  
      res.status(200).json({ message: 'Test request status updated successfully', updatedRequest });
    } catch (error) {
      console.error('Error updating test request status:', error);
      res.status(500).json({ message: 'Failed to update test request status. Please try again later.' });
    }
  });
  

  
module.exports = router;
