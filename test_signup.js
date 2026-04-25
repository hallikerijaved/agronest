fetch('http://localhost:8070/Farmer/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    first_name: 'Test',
    last_name: 'User',
    email: 'test@test.com',
    phone: '9876543210',
    state: 'MH',
    district: 'Mumbai',
    city: 'Mumbai',
    userName: 'testfarmer1',
    password: 'password123'
  })
}).then(res => res.json().then(data => ({status: res.status, data})))
  .then(console.log)
  .catch(console.error);
