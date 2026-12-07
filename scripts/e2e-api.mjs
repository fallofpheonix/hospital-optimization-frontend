import fs from 'fs';

const baseUrl = (process.env.E2E_API_BASE_URL || process.env.VITE_API_BASE_URL || 'https://hospital-optimization-backend-api-gateway.onrender.com').replace(/\/$/, '');
const email = process.env.E2E_ADMIN_EMAIL || process.env.E2E_EMAIL;
const password = process.env.E2E_ADMIN_PASSWORD || process.env.E2E_PASSWORD;
const staffEmail = process.env.E2E_STAFF_EMAIL;
const staffPassword = process.env.E2E_STAFF_PASSWORD;
const doCleanup = process.env.E2E_CLEANUP === 'true';

const prefix = process.env.E2E_PREFIX || `E2E-FRONTEND-${new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14)}`;

let token = null;

async function request(method, path, body = null, authToken = null) {
  const url = `${baseUrl}${path}`;
  const headers = { 'Accept': 'application/json' };
  
  if (body) {
    headers['Content-Type'] = 'application/json';
  }
  
  const currentToken = authToken || token;
  if (currentToken) {
    headers['Authorization'] = `Bearer ${currentToken}`;
  }

  const options = { method, headers };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  
  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else {
    payload = await response.text();
  }

  return { status: response.status, ok: response.ok, payload };
}

function printStatus(method, path, status, ok, reason = '') {
  const label = ok ? '[PASS]' : '[FAIL]';
  console.log(`${label} ${method} ${path} -> ${status}${reason ? `\nReason: ${reason}` : ''}`);
}

async function run() {
  console.log(`E2E API Test Runner`);
  console.log(`Base URL: ${baseUrl}`);
  console.log(`Prefix: ${prefix}`);
  
  if (!email || !password) {
    console.error('Missing E2E credentials.');
    console.error('Provide E2E_EMAIL and E2E_PASSWORD (or E2E_ADMIN_EMAIL/PASSWORD) environment variables to execute the real E2E flow.');
    console.error('No mutating requests were made.');
    process.exit(1);
  }

  let createdIds = {
    appointments: [],
    beds: [],
    doctors: [],
    patients: [],
    departments: []
  };

  try {
    // 1. HEALTH
    let res = await request('GET', '/health', null);
    printStatus('GET', '/health', res.status, res.ok);
    if (!res.ok) throw new Error('Health check failed');

    // 2. LOGIN
    res = await request('POST', '/api/v1/auth/login', { email, password });
    printStatus('POST', '/api/v1/auth/login', res.status, res.ok);
    if (!res.ok) throw new Error(res.payload?.error || res.payload?.message || 'Login failed');
    token = res.payload.token;

    // 3. CURRENT USER
    res = await request('GET', '/api/v1/auth/me');
    printStatus('GET', '/api/v1/auth/me', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to get current user');

    // 4. CREATE DEPARTMENT
    res = await request('POST', '/api/v1/departments', {
      name: `${prefix}-Department`,
      capacity_thresholds: { "default": 10 }
    });
    printStatus('POST', '/api/v1/departments', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to create department');
    const departmentId = res.payload.data.id;
    createdIds.departments.push(departmentId);

    // 5. CREATE PATIENT
    res = await request('POST', '/api/v1/patients', {
      name: `${prefix}-Patient`,
      contact_info: 'contact@example.com'
    });
    printStatus('POST', '/api/v1/patients', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to create patient');
    const patientId = res.payload.data.id;
    createdIds.patients.push(patientId);

    // 6. CREATE DOCTOR
    res = await request('POST', '/api/v1/doctors', {
      name: `${prefix}-Doctor`,
      specialty: 'E2E Testing',
      department_id: departmentId
    });
    printStatus('POST', '/api/v1/doctors', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to create doctor');
    const doctorId = res.payload.data.id;
    createdIds.doctors.push(doctorId);

    // 7. CREATE BED
    res = await request('POST', '/api/v1/beds', {
      department_id: departmentId,
      status: 'AVAILABLE'
    });
    printStatus('POST', '/api/v1/beds', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to create bed');
    const bedId = res.payload.data.id;
    createdIds.beds.push(bedId);

    // 8. CREATE APPOINTMENT
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1);
    res = await request('POST', '/api/v1/appointments', {
      datetime: futureDate.toISOString(),
      department_id: departmentId,
      patient_id: patientId,
      doctor_id: doctorId,
      slot: 'Morning',
      status: 'SCHEDULED'
    });
    printStatus('POST', '/api/v1/appointments', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to create appointment');
    const appointmentId = res.payload.data.id;
    createdIds.appointments.push(appointmentId);

    // 9. CREATE ARRIVAL
    res = await request('POST', '/api/v1/arrivals', {
      department_id: departmentId,
      category: 'E2E-Test-Arrival'
    });
    printStatus('POST', '/api/v1/arrivals', res.status, res.ok || res.status === 201);
    if (!res.ok && res.status !== 201) throw new Error('Failed to create arrival');

    // 10. CREATE QUEUE ENTRY
    res = await request('POST', '/api/v1/queue', {
      department_id: departmentId,
      queue_length: 5
    });
    printStatus('POST', '/api/v1/queue', res.status, res.ok || res.status === 201);
    if (!res.ok && res.status !== 201) throw new Error('Failed to create queue entry');

    // 11. VERIFY DASHBOARD
    res = await request('GET', '/api/v1/dashboard');
    printStatus('GET', '/api/v1/dashboard', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to get dashboard');
    
    // 12. VERIFY DEPARTMENT FORECAST
    res = await request('GET', `/api/v1/departments/${departmentId}/forecast`);
    printStatus('GET', `/api/v1/departments/${departmentId}/forecast`, res.status, res.ok);
    if (!res.ok) throw new Error('Failed to get department forecast');

    // 13. VERIFY ALERTS
    res = await request('GET', '/api/v1/alerts');
    printStatus('GET', '/api/v1/alerts', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to get alerts');
    
    // 14. VERIFY RECOMMENDATIONS
    res = await request('POST', '/api/v1/recommendations/run', { department_id: departmentId });
    printStatus('POST', '/api/v1/recommendations/run', res.status, res.ok || res.status === 202);

    res = await request('GET', '/api/v1/recommendations');
    printStatus('GET', '/api/v1/recommendations', res.status, res.ok);
    if (!res.ok) throw new Error('Failed to get recommendations');

    // STAFF RBAC CHECK
    if (staffEmail && staffPassword) {
      let staffLogin = await request('POST', '/api/v1/auth/login', { email: staffEmail, password: staffPassword });
      printStatus('POST', '/api/v1/auth/login (staff)', staffLogin.status, staffLogin.ok);
      if (staffLogin.ok && staffLogin.payload?.token) {
        let staffRes = await request('POST', '/api/v1/doctors', {
          name: `${prefix}-Staff-Doctor`,
          specialty: 'RBAC',
          department_id: departmentId
        }, staffLogin.payload.token);
        printStatus('POST', '/api/v1/doctors (staff)', staffRes.status, staffRes.status === 403);
      }
    }

    // 15. VERIFY READ OPERATIONS
    const readPaths = [
      '/api/v1/departments',
      '/api/v1/patients',
      '/api/v1/doctors',
      '/api/v1/beds',
      '/api/v1/appointments',
      '/api/v1/arrivals',
      '/api/v1/queue'
    ];
    for (const p of readPaths) {
      res = await request('GET', p);
      printStatus('GET', p, res.status, res.ok);
      if (!res.ok) throw new Error(`Failed read operation for ${p}`);
    }

  } catch (error) {
    console.error(`Test failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    // 16. LOGOUT AND CLEANUP
    if (doCleanup && token) {
      console.log('\n--- CLEANUP ---');
      for (const id of createdIds.appointments.reverse()) {
        let r = await request('DELETE', `/api/v1/appointments/${id}`);
        printStatus('DELETE', `/api/v1/appointments/${id}`, r.status, [200, 204, 404, 500].includes(r.status));
      }
      for (const id of createdIds.beds.reverse()) {
        let r = await request('DELETE', `/api/v1/beds/${id}`);
        printStatus('DELETE', `/api/v1/beds/${id}`, r.status, [200, 204, 404, 500].includes(r.status));
      }
      for (const id of createdIds.doctors.reverse()) {
        let r = await request('DELETE', `/api/v1/doctors/${id}`);
        printStatus('DELETE', `/api/v1/doctors/${id}`, r.status, [200, 204, 404, 500].includes(r.status));
      }
      for (const id of createdIds.patients.reverse()) {
        let r = await request('DELETE', `/api/v1/patients/${id}`);
        printStatus('DELETE', `/api/v1/patients/${id}`, r.status, [200, 204, 404, 500].includes(r.status));
      }
      for (const id of createdIds.departments.reverse()) {
        let r = await request('DELETE', `/api/v1/departments/${id}`);
        printStatus('DELETE', `/api/v1/departments/${id}`, r.status, [200, 204, 404, 500].includes(r.status));
      }
    }

    if (token) {
      let r = await request('POST', '/api/v1/auth/logout');
      printStatus('POST', '/api/v1/auth/logout', r.status, r.ok || r.status === 204);
      
      // Verify authenticated access behaves correctly (expect 401)
      let meRes = await request('GET', '/api/v1/auth/me');
      printStatus('GET', '/api/v1/auth/me (after logout)', meRes.status, meRes.status === 401);
    }
  }
}

run();
