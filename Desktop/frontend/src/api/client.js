import axios from 'axios';

export const BASE_URL = "http://localhost:8000/api/v1";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("claimai_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("claimai_token");
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// MOCK BACKEND FOR DEMO (Fallback when backend is not running)
const mockApi = (method, path, body) => {
  console.log("Mock API call:", method, path, body);
  return new Promise((resolve) => {
    setTimeout(() => {
      if (path === "/auth/login") {
        resolve({ data: { access_token: "mock_token_123", role: "admin", name: "Demo User" } });
        return;
      }
      if (path === "/metrics") {
        resolve({ data: { total_claims: 124, validated_today: 42, flagged: 7, avg_risk: 45 } });
        return;
      }
      if (path === "/risk/dashboard") {
        resolve({ data: { avg_risk_score: 45, low: 80, medium: 30, high: 14, 
          top_factors: [
            { name: "Missing prior authorization", count: 12 },
            { name: "Invalid CPT code", count: 8 },
            { name: "No clinical notes", count: 5 }
          ]
        } });
        return;
      }
      if (path === "/claims") {
        resolve({ data: [
          { claim_id: "CLM-1001", status: "COMPLETED", risk: { score: 20 }, mode: "FULL", parsed_claim: { insurance: "BlueCross", procedure_code: "29881" } },
          { claim_id: "CLM-1002", status: "FLAGGED", risk: { score: 85 }, mode: "FULL", parsed_claim: { insurance: "Aetna", procedure_code: "99214" } },
          { claim_id: "CLM-1003", status: "VALIDATING", risk: { score: 45 }, mode: "INSTANT", parsed_claim: { insurance: "Medicare", procedure_code: "J0178" } },
          { claim_id: "CLM-1004", status: "RECEIVED", risk: { score: 0 }, mode: "FULL", parsed_claim: { insurance: "Cigna", procedure_code: "90837" } },
        ] });
        return;
      }
      if (path.startsWith("/claims/") && path.endsWith("/audit")) {
        resolve({ data: {
          steps: [
            { step: "FHIR Parsed", timestamp: new Date().toISOString(), data: { valid: true } },
            { step: "Code Validation", timestamp: new Date().toISOString(), data: { errors: 0 } }
          ],
          latency_ms: 124
        } });
        return;
      }
      if (path.startsWith("/claims/")) {
        resolve({ data: {
          claim_id: path.split("/")[2] || "CLM-DEMO",
          status: "COMPLETED",
          parsed_claim: {
            insurance: "BlueCross BlueShield",
            procedure_code: "29881",
            diagnosis: ["M23.61"]
          },
          validation: {
            codes: { valid: true, errors: [] },
            modifiers: { valid: true, errors: [] },
            auth_status: { valid: false, errors: [{ field: "auth", message: "Prior auth required but not found" }] },
            clinical_notes: { valid: true, errors: [] }
          }
        } });
        return;
      }
      if (path.startsWith("/risk/") && path.endsWith("/score")) {
        resolve({ data: { score: 75, factors: [{ name: "Missing prior auth", score: 75 }] } });
        return;
      }
      if (path === "/fhir/parse") {
        resolve({ data: { valid: true, parsed: { insurance: "Demo Ins", procedure_code: "12345" } } });
        return;
      }
      if (path === "/claims/submit") {
        resolve({ data: { status: "RECEIVED", claim_id: "CLM-" + Math.floor(Math.random()*10000) } });
        return;
      }
      if (path === "/instant/authorize") {
        resolve({ data: { status: "COMPLETED", claim_id: "CLM-" + Math.floor(Math.random()*10000), instant_auth: { decision: "PROVISIONAL_APPROVED", risk_score: 15 } } });
        return;
      }
      if (path === "/validate/codes") return resolve({ data: { valid: true, errors: [] } });
      if (path === "/validate/modifiers") return resolve({ data: { valid: true, errors: [] } });
      if (path === "/validate/auth-status") return resolve({ data: { valid: false, errors: [{ field: "Prior Auth", message: "Missing required authorization" }] } });
      if (path === "/validate/clinical-notes") return resolve({ data: { valid: true, errors: [] } });
      if (path === "/rewrite/suggest") {
        resolve({ data: { suggestions: [{ field: "Procedure Code", original: "99214", suggested: "99213", reason: "Clinical notes do not support level 4" }] } });
        return;
      }
      if (path.endsWith("/diff")) {
        resolve({ data: { lines: [{ type: "remove", content: "code: 99214" }, { type: "add", content: "code: 99213" }] } });
        return;
      }
      if (path.endsWith("/apply")) {
        resolve({ data: { success: true } });
        return;
      }
      if (path === "/edi/generate") {
        resolve({ data: { edi_id: "EDI-123", edi_content: "ISA*00*          *00*          *ZZ*1234567        *ZZ*7654321        *230501*1200*^*00501*000000001*0*T*:~GS*HC*1234567*7654321*20230501*1200*1*X*005010X222A1~ST*837*0001~BHT*0019*00*0123*20230501*1200*CH~NM1*41*2*HOSPITAL INC*****46*123456789~PER*IC*JOHN DOE*TE*5551234567~NM1*40*2*INSURANCE CO*****46*987654321~HL*1**20*1~NM1*85*2*HOSPITAL INC*****XX*1234567893~N3*123 MAIN ST~N4*CITY*ST*12345~HL*2*1*22*0~SBR*P*18*******CI~NM1*IL*1*SMITH*JOHN****MI*123456789~N3*456 OAK AVE~N4*TOWN*ST*54321~CLM*CLM001*3200***11:B:1*Y*A*Y*Y~HI*BK:M2361~SV1*HC:29881*3200*UN*1***1~DTP*472*D8*20230410~SE*21*0001~GE*1*1~IEA*1*000000001~" } });
        return;
      }
      if (path.endsWith("/270")) return resolve({ data: "ISA*00*...270 Data..." });
      if (path.endsWith("/271")) return resolve({ data: "ISA*00*...271 Data..." });
      if (path === "/payers") {
        resolve({ data: [{ payer_id: "Medicare", last_updated: new Date().toISOString(), rules: ["Rule 1", "Rule 2"] }] });
        return;
      }
      if (path.includes("/rules")) {
        resolve({ data: { rules: ["CPT 29881 requires prior authorization", "Diagnosis M23.61 requires clinical notes indicating MRI confirmation"] } });
        return;
      }
      if (path === "/notifications") {
        resolve({ data: [{ _id: "1", type: "ALERT", message: "Claim CLM-1002 flagged for high risk", read: false, created_at: new Date().toISOString() }] });
        return;
      }
      if (path === "/health") {
        resolve({ data: { status: "ok", db: "connected", bedrock: "connected" } });
        return;
      }
      resolve({ data: {} });
    }, 400);
  });
};

export const api = async (method, path, body, raw = false) => {
  try {
    const res = await apiClient({ method, url: path, data: body });
    if (raw) return res;
    return res.data;
  } catch (error) {
    if (error.response) {
      if (raw) return error.response;
      throw error.response.data;
    } else {
      // Fallback to mock API if backend is unavailable
      const res = await mockApi(method, path, body);
      return res.data;
    }
  }
};

export const GET = (p) => api("GET", p);
export const POST = (p, b) => api("POST", p, b);
export const PUT = (p, b) => api("PUT", p, b);
export const DEL = (p) => api("DELETE", p);
