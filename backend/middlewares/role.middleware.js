const ApiResponse = require("../utils/ApiResponse");

// Allow the request only if the logged-in user's role is one of `roles`.
// Use after the auth middleware, which sets req.userRole from the token.
// Example: router.delete("/:id", auth, requireRole("admin"), handler)
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      console.log(`[RBAC] blocked ${req.userRole} from ${req.method} ${req.originalUrl}`);
      return ApiResponse.forbidden("You do not have permission for this action").send(res);
    }
    next();
  };
};

module.exports = requireRole;