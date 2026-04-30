"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getChildAIInsight = exports.getChildGrowthSummary = void 0;

var _childRepository = require("@/repositories/childRepository");

var _observationRepository = require("@/repositories/observationRepository");

var _insight = require("@/services/insight.service");

var _action = require("@/services/action.service");

var _response = require("@/utils/response");

var _geminiService = require("@/services/geminiService");

var getChildGrowthSummary = function getChildGrowthSummary(req, res) {
  var _ref, childId, child, insights, childTraits, actions;

  return regeneratorRuntime.async(function getChildGrowthSummary$(_context) {
    while (1) {
      switch (_context.prev = _context.next) {
        case 0:
          _context.prev = 0;
          _ref = req.params || {}, childId = _ref.childId;
          console.log("[DASHBOARD] Request for child ".concat(childId));

          if (childId) {
            _context.next = 5;
            break;
          }

          return _context.abrupt("return", (0, _response.errorResponse)(res, "childId is required", 400));

        case 5:
          console.log("[DASHBOARD] Fetching child profile for ".concat(childId));
          _context.next = 8;
          return regeneratorRuntime.awrap((0, _childRepository.getChildProfile)(childId));

        case 8:
          child = _context.sent;

          if (child) {
            _context.next = 12;
            break;
          }

          console.log("[DASHBOARD] Child ".concat(childId, " not found, returning empty response"));
          return _context.abrupt("return", (0, _response.successResponse)(res, {
            child: {
              id: childId,
              traits: {}
            },
            insights: [],
            actions: []
          }, 'Child profile not found - no data available yet'));

        case 12:
          console.log("[DASHBOARD] Generating insights for ".concat(childId));
          _context.next = 15;
          return regeneratorRuntime.awrap((0, _insight.generateChildInsights)(childId, child.name || "Your child"));

        case 15:
          insights = _context.sent;
          console.log("[DASHBOARD] Getting recommended actions for ".concat(childId));
          childTraits = child.traits || {};
          console.log("[DASHBOARD] Child traits:", JSON.stringify(childTraits));
          actions = (0, _action.getRecommendedActions)(childTraits);
          console.log("[DASHBOARD] Generated ".concat(actions.length, " actions"));
          console.log("[DASHBOARD] Successfully generated response for ".concat(childId));
          return _context.abrupt("return", (0, _response.successResponse)(res, {
            child: child,
            insights: insights,
            actions: actions
          }, "Growth summary retrieved successfully"));

        case 25:
          _context.prev = 25;
          _context.t0 = _context["catch"](0);
          console.error("[DASHBOARD] Error fetching growth summary:", _context.t0);
          return _context.abrupt("return", (0, _response.errorResponse)(res, "Internal server error fetching growth summary", 500));

        case 29:
        case "end":
          return _context.stop();
      }
    }
  }, null, null, [[0, 25]]);
};

exports.getChildGrowthSummary = getChildGrowthSummary;

var getChildAIInsight = function getChildAIInsight(req, res) {
  var _ref2, childId, child, observations, lastObservation, recentDeltas, insights, summary;

  return regeneratorRuntime.async(function getChildAIInsight$(_context2) {
    while (1) {
      switch (_context2.prev = _context2.next) {
        case 0:
          _context2.prev = 0;
          _ref2 = req.params || {}, childId = _ref2.childId;

          if (childId) {
            _context2.next = 4;
            break;
          }

          return _context2.abrupt("return", (0, _response.errorResponse)(res, "childId is required", 400));

        case 4:
          _context2.next = 6;
          return regeneratorRuntime.awrap((0, _childRepository.getChildProfile)(childId));

        case 6:
          child = _context2.sent;

          if (child) {
            _context2.next = 9;
            break;
          }

          return _context2.abrupt("return", (0, _response.errorResponse)(res, "Child profile not found", 404));

        case 9:
          _context2.next = 11;
          return regeneratorRuntime.awrap((0, _observationRepository.getObservationsByChild)(childId, 1));

        case 11:
          observations = _context2.sent;
          lastObservation = observations[0] || {};
          recentDeltas = lastObservation.impactfulDeltas || []; // 2. Fetch longitudinal trends

          _context2.next = 16;
          return regeneratorRuntime.awrap((0, _insight.generateChildInsights)(childId, child.name || "Your child"));

        case 16:
          insights = _context2.sent;
          _context2.next = 19;
          return regeneratorRuntime.awrap((0, _geminiService.generateComprehensiveSummary)(child.name || "Your child", child.traits || {}, insights, recentDeltas));

        case 19:
          summary = _context2.sent;
          return _context2.abrupt("return", (0, _response.successResponse)(res, {
            summary: summary
          }, "AI Insight generated successfully"));

        case 23:
          _context2.prev = 23;
          _context2.t0 = _context2["catch"](0);
          console.error("Error generating AI insight:", _context2.t0);
          return _context2.abrupt("return", (0, _response.errorResponse)(res, "Internal server error generating AI insight", 500));

        case 27:
        case "end":
          return _context2.stop();
      }
    }
  }, null, null, [[0, 23]]);
};

exports.getChildAIInsight = getChildAIInsight;