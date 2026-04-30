"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.generateChildInsights = void 0;

var _childRepository = require("@/repositories/childRepository");

var _insight = require("@/models/insight.model");

var _insight2 = require("@/enums/insight.enum");

var _geminiService = require("@/services/geminiService");

function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _nonIterableRest(); }

function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance"); }

function _iterableToArrayLimit(arr, i) { if (!(Symbol.iterator in Object(arr) || Object.prototype.toString.call(arr) === "[object Arguments]")) { return; } var _arr = []; var _n = true; var _d = false; var _e = undefined; try { for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) { _arr.push(_s.value); if (i && _arr.length === i) break; } } catch (err) { _d = true; _e = err; } finally { try { if (!_n && _i["return"] != null) _i["return"](); } finally { if (_d) throw _e; } } return _arr; }

function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }

var generateChildInsights = function generateChildInsights() {
  var childId,
      childName,
      traitStates,
      traitAggregates,
      insights,
      _args2 = arguments;
  return regeneratorRuntime.async(function generateChildInsights$(_context2) {
    while (1) {
      switch (_context2.prev = _context2.next) {
        case 0:
          childId = _args2.length > 0 && _args2[0] !== undefined ? _args2[0] : "";
          childName = _args2.length > 1 && _args2[1] !== undefined ? _args2[1] : "your child";

          if (childId) {
            _context2.next = 4;
            break;
          }

          return _context2.abrupt("return", []);

        case 4:
          _context2.prev = 4;
          console.log("[INSIGHT] Generating insights for child ".concat(childId, "..."));
          _context2.next = 8;
          return regeneratorRuntime.awrap((0, _childRepository.getTraitStatesByChild)(childId, 100));

        case 8:
          traitStates = _context2.sent;
          console.log("[INSIGHT] Found ".concat(traitStates.length, " trait states for child ").concat(childId));

          if (!(traitStates.length < 2)) {
            _context2.next = 13;
            break;
          }

          console.log("[INSIGHT] Not enough trait states to generate insights for ".concat(childId));
          return _context2.abrupt("return", []);

        case 13:
          traitAggregates = {};
          traitStates.forEach(function (_ref) {
            var trait = _ref.trait,
                delta = _ref.delta;

            if (!traitAggregates[trait]) {
              traitAggregates[trait] = {
                totalDelta: 0,
                count: 0,
                deltas: []
              };
            }

            traitAggregates[trait].totalDelta += delta;
            traitAggregates[trait].count += 1;
            traitAggregates[trait].deltas.push(delta);
          });
          console.log("[INSIGHT] Processing ".concat(Object.keys(traitAggregates).length, " trait aggregates for ").concat(childId));
          _context2.next = 18;
          return regeneratorRuntime.awrap(Promise.all(Object.entries(traitAggregates).map(function _callee(_ref2) {
            var _ref3, trait, data, totalDelta, count, deltas, avgDelta, recentTrend, type, message, _totalDelta, _count, _type, fallbackMessage;

            return regeneratorRuntime.async(function _callee$(_context) {
              while (1) {
                switch (_context.prev = _context.next) {
                  case 0:
                    _ref3 = _slicedToArray(_ref2, 2), trait = _ref3[0], data = _ref3[1];
                    _context.prev = 1;
                    totalDelta = data.totalDelta, count = data.count, deltas = data.deltas;
                    avgDelta = totalDelta / count;
                    recentTrend = deltas.slice(-5); // last 5 observations

                    type = _insight2.INSIGHT_TYPES.STABLE;
                    if (totalDelta > 2) type = _insight2.INSIGHT_TYPES.IMPROVING;else if (totalDelta < -1) type = _insight2.INSIGHT_TYPES.REGRESSING; // Call Gemini for a unique, score-aware message

                    _context.next = 9;
                    return regeneratorRuntime.awrap((0, _geminiService.generateTraitInsightMessage)({
                      childName: childName,
                      trait: trait,
                      type: type,
                      totalDelta: totalDelta,
                      avgDelta: avgDelta.toFixed(2),
                      observationCount: count,
                      recentTrend: recentTrend
                    }));

                  case 9:
                    message = _context.sent;
                    return _context.abrupt("return", (0, _insight.createInsightModel)({
                      childId: childId,
                      trait: trait,
                      type: type,
                      message: message,
                      velocity: totalDelta
                    }));

                  case 13:
                    _context.prev = 13;
                    _context.t0 = _context["catch"](1);
                    console.error("Error generating insight for trait ".concat(trait, ":"), _context.t0); // Return a fallback insight if AI generation fails

                    _totalDelta = data.totalDelta, _count = data.count;
                    _type = _insight2.INSIGHT_TYPES.STABLE;
                    if (_totalDelta > 2) _type = _insight2.INSIGHT_TYPES.IMPROVING;else if (_totalDelta < -1) _type = _insight2.INSIGHT_TYPES.REGRESSING;
                    fallbackMessage = _type === _insight2.INSIGHT_TYPES.IMPROVING ? "".concat(childName, "'s ").concat(trait, " has improved steadily (+").concat(_totalDelta, " over ").concat(_count, " sessions) \u2014 keep reinforcing this!") : _type === _insight2.INSIGHT_TYPES.REGRESSING ? "".concat(childName, "'s ").concat(trait, " has dipped recently (").concat(_totalDelta, " over ").concat(_count, " sessions) \u2014 some extra attention here would help.") : "".concat(childName, "'s ").concat(trait, " is holding steady across ").concat(_count, " observations.");
                    return _context.abrupt("return", (0, _insight.createInsightModel)({
                      childId: childId,
                      trait: trait,
                      type: _type,
                      message: fallbackMessage,
                      velocity: _totalDelta
                    }));

                  case 21:
                  case "end":
                    return _context.stop();
                }
              }
            }, null, null, [[1, 13]]);
          })));

        case 18:
          insights = _context2.sent;
          console.log("[INSIGHT] Successfully generated ".concat(insights.length, " insights for ").concat(childId));
          return _context2.abrupt("return", insights);

        case 23:
          _context2.prev = 23;
          _context2.t0 = _context2["catch"](4);
          console.error("[INSIGHT] Critical error generating insights for ".concat(childId, ":"), _context2.t0); // Return empty array instead of throwing to prevent 500 errors

          return _context2.abrupt("return", []);

        case 27:
        case "end":
          return _context2.stop();
      }
    }
  }, null, null, [[4, 23]]);
};

exports.generateChildInsights = generateChildInsights;