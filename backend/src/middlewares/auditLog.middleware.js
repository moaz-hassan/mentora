

import { logAudit } from "../services/admin/logs.service.js";


const getActionType = (method, path) => {
  const methodMap = {
    POST: 'create',
    PUT: 'update',
    PATCH: 'update',
    DELETE: 'delete',
    GET: 'view'
  };

  return methodMap[method] || 'action';
};


const getResourceType = (path) => {
  
  const match = path.match(/\/api\/admin\/([^\/]+)/);
  if (match) {
    return match[1];
  }
  return 'unknown';
};


const getResourceId = (params) => {
  return params.id || params.courseId || params.userId || null;
};


const generateDescription = (method, resourceType, resourceId, body) => {
  const action = getActionType(method);
  const resource = resourceType.replace(/-/g, ' ');
  
  if (resourceId) {
    return `${action} ${resource} (ID: ${resourceId})`;
  }
  
  return `${action} ${resource}`;
};


const SENSITIVE_KEY_RE = /password|token|secret|authorization|credit|card|cvv/i;

const redactObject = (obj) => {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(redactObject);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = SENSITIVE_KEY_RE.test(k) ? "[REDACTED]" : redactObject(v);
  }
  return out;
};

export const auditLogMiddleware = async (req, res, next) => {
  const fullPath = req.originalUrl || `${req.baseUrl || ""}${req.path || ""}`;
  if (!fullPath.startsWith("/api/admin")) {
    return next();
  }

  
  if (req.method === 'GET') {
    return next();
  }

  
  if (!req.user || req.user.role !== 'admin') {
    return next();
  }

  
  const originalSend = res.send;
  let responseBody;

  res.send = function (data) {
    responseBody = data;
    originalSend.call(this, data);
  };

  
  res.on('finish', async () => {
    try {
      const actionType = getActionType(req.method, fullPath);
      const resourceType = getResourceType(fullPath);
      const resourceId = getResourceId(req.params);
      const description = generateDescription(req.method, resourceType, resourceId, req.body);

      const status = res.statusCode >= 200 && res.statusCode < 300 ? "success" : "failed";

      await logAudit({
        adminId: req.user.id,
        actionType,
        resourceType,
        resourceId,
        description,
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.get("user-agent"),
        status,
        metadata: {
          method: req.method,
          path: fullPath,
          statusCode: res.statusCode,
          body: redactObject(req.body),
          query: req.query,
        },
      });
    } catch (error) {
      
      console.error('Audit logging error:', error);
    }
  });

  next();
};


export const logAdminAction = async (req, actionType, resourceType, resourceId, description, metadata = {}) => {
  if (!req.user || req.user.role !== 'admin') {
    return;
  }

  try {
    await logAudit({
      adminId: req.user.id,
      actionType,
      resourceType,
      resourceId,
      description,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('user-agent'),
      status: 'success',
      metadata
    });
  } catch (error) {
    console.error('Manual audit logging error:', error);
  }
};

export default auditLogMiddleware;
