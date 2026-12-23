"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
var claude_code_1 = require("claude-code");
var PANE = 'pins';
var POLL_MS = 3 * 60 * 1000;
var MAX_OPEN = 8;
var MAX_DECISIONS = 5;
var MAX_PER_PR = 3;
var PR_URL = /https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+/;
var REVIEW_HINT = /\breview|\baudit/i;
var IDLE_MS = 5 * 60 * 1000;
var IDLE_CHECK_MS = 30 * 1000;
var board = (0, claude_code_1.atom)({ plugin: 'pin-message-plus', key: 'board' }, []);
var autopin = (0, claude_code_1.atom)({ plugin: 'pin-message-plus', key: 'autopin' }, true);
var recap = (0, claude_code_1.atom)({ plugin: 'pin-message-plus', key: 'recap' }, null);
// Markdown takes 10000 chars and no control characters but tab and newline.
var clean = function (text) {
    return text
        .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
        .trim()
        .slice(0, 10000);
};
var oneLine = function (text, limit) {
    if (limit === void 0) { limit = 200; }
    var flat = clean(text).replace(/\s+/g, ' ');
    return flat.length <= limit ? flat : "".concat(flat.slice(0, limit - 1).trimEnd(), "\u2026");
};
// Over the limit: the first `head` share of it, then the rest from the end.
var clip = function (flat, limit, head) {
    if (flat.length <= limit)
        return flat;
    var start = Math.floor(limit * head);
    return "".concat(start > 0 ? "".concat(flat.slice(0, start).trimEnd(), " [\u2026] ") : '…').concat(flat.slice(flat.length - (limit - start)).trimStart());
};
var LABELS = {
    pr: 'Open PRs',
    review: 'In review',
    decision: 'Needs decision',
    open: 'Open items',
    manual: 'Pinned',
};
var SEVERITIES = ['critical', 'high', 'medium', 'low'];
var SEVERITY_ICON = { critical: '🔴', high: '🟠', medium: '🟡', low: '⚪' };
var asSeverity = function (value) {
    return SEVERITIES.includes(value) ? value : 'medium';
};
// ReportFindings' own scale onto ours.
var fromReportSeverity = function (value) {
    return value === 'important' ? 'high' : value === 'nit' ? 'low' : 'medium';
};
var reviewStatus = function (review) {
    var _a;
    var open = review.findings.filter(function (one) { return one.isOpen; });
    var total = review.findings.length;
    if (total === 0)
        return "\u2705 review passed \u00B7 round ".concat(review.rounds);
    if (open.length === 0)
        return "\u2714 all ".concat(total, " fixed \u00B7 round ").concat(review.rounds, " \u00B7 re-review pending");
    var highest = (_a = SEVERITIES.find(function (level) { return open.some(function (one) { return one.severity === level; }); })) !== null && _a !== void 0 ? _a : 'medium';
    return "round ".concat(review.rounds, " \u00B7 ").concat(SEVERITY_ICON[highest], " highest: ").concat(highest, " \u00B7 ").concat(open.length, "/").concat(total, " open");
};
var CURATOR_SYSTEM = "You keep a short board of OPEN ITEMS beside a working conversation between a user and an assistant, so the user can see at a glance what is still open for them.\nPin kinds:\n- \"decision\": a question or choice the assistant put to the USER and is waiting on, e.g. \"[Q1] Do you want X or Y?\", \"Should I go ahead with X?\".\n- \"open\": work still open for the user. Only these: (1) items the USER says remain or wants to come back to (\"what remains is X\", \"we still need Y\", \"we'll talk about Z later\"); (2) the parts of a multi-part reply (sections A, B, C... or a numbered list of things to review or act on) the user has not handled yet; (3) a topic the user left unfinished by switching to another one.\nAdding:\n- ONE pin per item. A reply whose sections A, B, C each need the user's review or action gives one \"open\" pin per section, never one pin for the whole reply.\n- Do not pin the assistant's own side remarks, caveats, ideas or findings unless they are put to the user as a question.\n- Do not pin finished work, an explanation the user asked for and got, or a PR being opened (PRs are tracked separately).\n- Never add a pin that duplicates an existing one, even worded differently.\n- \"pr\": when the item is about one of the tracked PRs (a review result to act on, a question on how to fix its issue, a comment to answer), that PR's number; leave it out for anything else.\nRemoving:\n- Remove a \"decision\" pin as soon as the user answers it in any way: yes, no, a different choice, or a new instruction that settles it.\n- Remove an \"open\" pin when the exchange shows that item done, covered, or dropped by the user.\n- Remove ONLY the pins whose own item was closed. A change of direction, a \"no\", or a new task does not close the other pins: keep them.\n- When the user states what remains, make the board match what they said: remove pins they did not list.\nCode review:\n- You also get the open code-review findings: mark one fixed when the assistant's latest reply shows it was fixed or deliberately dismissed.\nFormat:\n- \"text\": a short title naming the item, 3-8 words, max 60 characters (e.g. \"Review B: prompt diff v14\u2192v17\", \"Decide: post A1\u2013A7 or hand off\").\n- \"source\": 2-6 distinctive words copied verbatim from the message where the item is stated, so it can be found again.\n- Most turns need no change.\nReply with JSON only: {\"add\":[{\"kind\":\"decision\"|\"open\",\"text\":\"...\",\"source\":\"...\",\"pr\":<number, optional>}],\"remove\":[\"<pin id>\"],\"fixed\":[\"<finding id>\"]}";
var EXTRACT_SYSTEM = "You read the report of a code reviewer (a subagent, /code-review, or Codex).\nExtract its findings. Severity scale: critical, high, medium, low. Map the reviewer's own words: blocker/critical -> critical; important/major/bug -> high; medium/moderate/pre-existing -> medium; minor/nit/style -> low.\nReply with JSON only: {\"findings\":[{\"title\":\"<max 60 chars>\",\"severity\":\"critical|high|medium|low\"}]}\nA clean review with nothing to fix: {\"findings\":[]}. If the text is not a code-review report at all: {\"notReview\":true}";
var jsonOf = function (text) {
    var _a;
    var json = (_a = text.match(/\{[\s\S]*\}/)) === null || _a === void 0 ? void 0 : _a[0];
    if (!json)
        return undefined;
    try {
        return JSON.parse(json);
    }
    catch (_b) {
        return undefined;
    }
};
var parseOps = function (text) {
    var _a;
    var raw = (_a = jsonOf(text)) !== null && _a !== void 0 ? _a : {};
    var strings = function (value) { return (Array.isArray(value) ? value.filter(function (one) { return typeof one === 'string'; }) : []); };
    return {
        add: (Array.isArray(raw.add) ? raw.add : [])
            .filter(function (one) { return ((one === null || one === void 0 ? void 0 : one.kind) === 'decision' || (one === null || one === void 0 ? void 0 : one.kind) === 'open') && typeof one.text === 'string'; })
            .map(function (one) { return ({
            kind: one.kind,
            text: one.text,
            source: typeof one.source === 'string' ? one.source : '',
            pr: Number.isInteger(Number(one.pr)) && one.pr !== null && one.pr !== '' ? Number(one.pr) : undefined,
        }); }),
        remove: strings(raw.remove),
        fixed: strings(raw.fixed),
    };
};
// The prompt each main-loop turn started with; the one before it; the turn running now.
var prompts = new Map();
var lastPrompt = '';
// The previous main-loop answer: the question a short "yes" or "no" answers is at its end.
var lastAnswer = '';
var currentTurn = '';
var seq = 0;
// /pin-find's last query and which of its matches it showed.
var findQuery = '';
var findIndex = 0;
// When the person last wrote in the chat; whether a main-loop turn is running; a recap being written.
var lastActive = 0;
var isRunning = false;
var isRecapping = false;
// A `-p` run or the SDK: no person to pin for, so the mod stays out of the way and saves nothing.
var isHeadless = false;
// Saved per conversation in the plugin's store, so a resumed conversation gets its pins back.
var MAX_SAVED = 30;
var SAVED_PREFIX = 'session:';
var save = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var key, _a, _b, saved, keys, dated, _i, keys_1, one, _c, _d, _e, _f, old;
    var _g, _h;
    var _j, _k;
    return __generator(this, function (_l) {
        switch (_l.label) {
            case 0:
                if (isHeadless)
                    return [2 /*return*/];
                _b = (_a = "".concat(SAVED_PREFIX)).concat;
                return [4 /*yield*/, $.session.id()];
            case 1:
                key = _b.apply(_a, [_l.sent()]);
                _g = {};
                return [4 /*yield*/, (0, claude_code_1.read)($, board)];
            case 2:
                _g.board = _l.sent();
                return [4 /*yield*/, (0, claude_code_1.read)($, autopin)];
            case 3:
                _g.autopin = _l.sent();
                return [4 /*yield*/, (0, claude_code_1.read)($, recap)];
            case 4:
                _g.recap = _l.sent();
                return [4 /*yield*/, $.clock.now()];
            case 5:
                saved = (_g.savedAt = _l.sent(),
                    _g);
                return [4 /*yield*/, $.store.set(key, saved)
                    // Keep the newest conversations only: the store holds 4 MiB in all.
                ];
            case 6:
                _l.sent();
                return [4 /*yield*/, $.store.keys()];
            case 7:
                keys = (_l.sent()).filter(function (one) { return one.startsWith(SAVED_PREFIX); });
                if (keys.length <= MAX_SAVED)
                    return [2 /*return*/];
                dated = [];
                _i = 0, keys_1 = keys;
                _l.label = 8;
            case 8:
                if (!(_i < keys_1.length)) return [3 /*break*/, 11];
                one = keys_1[_i];
                _d = (_c = dated).push;
                _h = { key: one };
                return [4 /*yield*/, $.store.get(one)];
            case 9:
                _d.apply(_c, [(_h.at = (_k = (_j = ((_l.sent()))) === null || _j === void 0 ? void 0 : _j.savedAt) !== null && _k !== void 0 ? _k : 0, _h)]);
                _l.label = 10;
            case 10:
                _i++;
                return [3 /*break*/, 8];
            case 11:
                _e = 0, _f = dated.sort(function (a, b) { return b.at - a.at; }).slice(MAX_SAVED);
                _l.label = 12;
            case 12:
                if (!(_e < _f.length)) return [3 /*break*/, 15];
                old = _f[_e];
                return [4 /*yield*/, $.store.delete(old.key)];
            case 13:
                _l.sent();
                _l.label = 14;
            case 14:
                _e++;
                return [3 /*break*/, 12];
            case 15: return [2 /*return*/];
        }
    });
}); };
var restore = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var saved, _a, _b, _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _b = (_a = $.store).get;
                _d = (_c = "".concat(SAVED_PREFIX)).concat;
                return [4 /*yield*/, $.session.id()];
            case 1: return [4 /*yield*/, _b.apply(_a, [_d.apply(_c, [_f.sent()])])];
            case 2:
                saved = (_f.sent());
                _e = !saved;
                if (_e) return [3 /*break*/, 4];
                return [4 /*yield*/, (0, claude_code_1.read)($, board)];
            case 3:
                _e = (_f.sent()).length > 0;
                _f.label = 4;
            case 4:
                if (_e)
                    return [2 /*return*/, false
                        // Boards saved before 0.12 called open items 'thread'.
                    ];
                // Boards saved before 0.12 called open items 'thread'.
                return [4 /*yield*/, (0, claude_code_1.update)($, board, function () { return saved.board.map(function (pin) { return (pin.kind === 'thread' ? __assign(__assign({}, pin), { kind: 'open' }) : pin); }); })];
            case 5:
                // Boards saved before 0.12 called open items 'thread'.
                _f.sent();
                return [4 /*yield*/, (0, claude_code_1.update)($, autopin, function () { return saved.autopin; })];
            case 6:
                _f.sent();
                return [4 /*yield*/, (0, claude_code_1.update)($, recap, function () { var _a; return (_a = saved.recap) !== null && _a !== void 0 ? _a : null; })];
            case 7:
                _f.sent();
                return [2 /*return*/, saved.board.length > 0 || Boolean(saved.recap)];
        }
    });
}); };
var setBoard = function ($, change) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, (0, claude_code_1.update)($, board, change)];
            case 1:
                _a.sent();
                return [4 /*yield*/, save($)];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var setAutopin = function ($, change) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, (0, claude_code_1.update)($, autopin, change)];
            case 1:
                _a.sent();
                return [4 /*yield*/, save($)];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var setRecap = function ($, change) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, (0, claude_code_1.update)($, recap, change)];
            case 1:
                _a.sent();
                return [4 /*yield*/, save($)];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var RECAP_SYSTEM = "You write a recap note for a user who stepped away from a conversation with an AI assistant. They read it on return to pick up where they left off.\nWrite one or two sentences, 40 words at most. Put first where things stand now: what the assistant is doing, or what it is waiting on the user for. Then, only if room remains, the task it belongs to.\n- The latest task is what the user last asked for. Use earlier messages only to understand what short replies like \"yes\", \"do B\" or \"that one\" refer to; never recap finished earlier tasks.\n- If the user's reply does not make clear which option they chose, say so rather than guessing.\n- \"Assistant status\" tells you whether the assistant is still working or its turn has ended.\n- Refer to the assistant as \"Claude\" and the user as \"you\". Never write \"I\".\nReply with the note only: no heading, no quotes, no lead-in such as \"The last stretch\".";
// The idle recap: Haiku over the newest messages. A /pin-note written meanwhile is never overwritten,
// unless the person asked for this recap (isForced). Resolves whether a recap was written.
var makeRecap = function ($_1) {
    var args_1 = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        args_1[_i - 1] = arguments[_i];
    }
    return __awaiter(void 0, __spreadArray([$_1], args_1, true), void 0, function ($, isForced) {
        var rows, kept, lastAssistant_1, lines, latestPrompt, wasRunning_1, reply, text_1;
        var _a;
        if (isForced === void 0) { isForced = false; }
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (isRecapping)
                        return [2 /*return*/, false];
                    isRecapping = true;
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, , 6, 7]);
                    return [4 /*yield*/, $.session.messages({ last: 20 })];
                case 2:
                    rows = _b.sent();
                    if (!Array.isArray(rows))
                        return [2 /*return*/, false];
                    kept = rows.filter(isSearchable);
                    if (kept.length === 0)
                        return [2 /*return*/, false];
                    lastAssistant_1 = kept.map(function (one) { return one.role; }).lastIndexOf('assistant');
                    lines = kept.map(function (one, index) {
                        var flat = clean(one.text).replace(/\s+/g, ' ');
                        var text = index === lastAssistant_1 ? clip(flat, 1500, 0) : clip(flat, 800, 0.4);
                        return "[".concat(index + 1, "] ").concat(one.role, ": ").concat(text);
                    });
                    latestPrompt = oneLine((_a = prompts.get(currentTurn)) !== null && _a !== void 0 ? _a : lastPrompt, 600);
                    wasRunning_1 = isRunning;
                    return [4 /*yield*/, $.model.complete({
                            model: 'haiku',
                            system: RECAP_SYSTEM,
                            prompt: [
                                lines.join('\n'),
                                latestPrompt && "Latest user message: \"".concat(latestPrompt, "\""),
                                "Assistant status: ".concat(wasRunning_1 ? 'STILL WORKING (a turn is running)' : 'idle, its turn has ended'),
                            ]
                                .filter(Boolean)
                                .join('\n\n'),
                            maxTokens: 90,
                            effort: 'low',
                            timeoutMs: 15000,
                        })];
                case 3:
                    reply = _b.sent();
                    if (!reply.isAnswered || !reply.text.trim())
                        return [2 /*return*/, false];
                    text_1 = oneLine(reply.text, 400);
                    return [4 /*yield*/, setRecap($, function (current) { return ((current === null || current === void 0 ? void 0 : current.isNote) && !isForced ? current : { text: text_1, isNote: false, isWhileRunning: wasRunning_1 }); })];
                case 4:
                    _b.sent();
                    return [4 /*yield*/, showPane($)];
                case 5:
                    _b.sent();
                    return [2 /*return*/, true];
                case 6:
                    isRecapping = false;
                    return [7 /*endfinally*/];
                case 7: return [2 /*return*/];
            }
        });
    });
};
var checkIdle = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, $.clock.now()];
            case 1:
                _a = (_b.sent()) - lastActive < IDLE_MS;
                if (_a) return [3 /*break*/, 3];
                return [4 /*yield*/, (0, claude_code_1.read)($, recap)];
            case 2:
                _a = (_b.sent());
                _b.label = 3;
            case 3:
                if (_a)
                    return [2 /*return*/];
                return [4 /*yield*/, makeRecap($)];
            case 4:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); };
var newId = function ($) { return __awaiter(void 0, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = "".concat;
            return [4 /*yield*/, $.clock.now()];
        case 1: return [2 /*return*/, _a.apply("", [_b.sent(), "-"]).concat(seq++)
            // The newest main-conversation reply with text: what a pin made now jumps back to.
        ];
    }
}); }); };
// The newest main-conversation reply with text: what a pin made now jumps back to.
var lastReplyAnchor = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var rows;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, $.session.messages({ last: 30 })];
            case 1:
                rows = _b.sent();
                if (!Array.isArray(rows))
                    return [2 /*return*/, undefined];
                return [2 /*return*/, (_a = rows.filter(function (one) { return one.role === 'assistant' && one.text.trim() !== ''; }).at(-1)) === null || _a === void 0 ? void 0 : _a.uuid];
        }
    });
}); };
// A pin shows a title of what the text is, never the text itself; the jump button reaches the rest.
var titleOf = function ($, text) { return __awaiter(void 0, void 0, void 0, function () {
    var reply, title;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, $.model.complete({
                    model: 'haiku',
                    system: 'Write a short title for a pinned chat message, so its reader can recognize it in a list. ' +
                        '3-8 words, at most 60 characters, plain text (no markdown, backticks, or quotes), no trailing period.\n' +
                        'Name the main point: what the text concludes, answers, or delivers, usually stated at its start. ' +
                        'Ignore side notes, asides, follow-up offers and closing questions, even when they take up more space. ' +
                        'For a fragment, name what the fragment itself says.\nReply with the title only.',
                    prompt: text.slice(0, 8000),
                    maxTokens: 40,
                    effort: 'low',
                    timeoutMs: 8000,
                })];
            case 1:
                reply = _b.sent();
                title = reply.isAnswered ? oneLine(reply.text.replace(/[`*]/g, '').replace(/^["'#\s]+|["'.\s]+$/g, ''), 60) : '';
                return [2 /*return*/, title || oneLine((_a = text.split('\n')[0]) !== null && _a !== void 0 ? _a : '', 60)];
        }
    });
}); };
// Rendered text (a selection) against stored markdown: compare letters and digits only.
var SEARCH_DEPTH = 2000;
var bare = function (text) { return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''); };
// What /pin and /pin-find search: messages with text, slash-command rows left out.
var isSearchable = function (one) { return one.text.trim() !== '' && !(one.role === 'user' && /^\s*(\/|<command-)/.test(one.text)); };
var findSelection = function (rows, selected) {
    var needle = bare(selected).slice(0, 120);
    return needle === '' ? undefined : __spreadArray([], rows, true).reverse().find(function (one) { return bare(one.text).includes(needle); });
};
var findWords = function (rows, words) {
    var needles = words.toLowerCase().split(/\s+/).filter(Boolean);
    return __spreadArray([], rows, true).reverse().find(function (one) {
        var hay = one.text.toLowerCase();
        return needles.every(function (needle) { return hay.includes(needle); });
    });
};
// Fuzzy search: a query word matches a message word it is a prefix of, sits inside, or is a typo or two away from.
var distance = function (a, b) {
    var _a, _b, _c, _d;
    var row = Array.from({ length: b.length + 1 }, function (_, index) { return index; });
    for (var i = 1; i <= a.length; i++) {
        var next = [i];
        for (var j = 1; j <= b.length; j++) {
            next[j] = Math.min(((_a = row[j]) !== null && _a !== void 0 ? _a : 0) + 1, ((_b = next[j - 1]) !== null && _b !== void 0 ? _b : 0) + 1, ((_c = row[j - 1]) !== null && _c !== void 0 ? _c : 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        row = next;
    }
    return (_d = row[b.length]) !== null && _d !== void 0 ? _d : 0;
};
var wordsOf = function (text) { var _a; return (_a = text.toLowerCase().match(/[\p{L}\p{N}]+/gu)) !== null && _a !== void 0 ? _a : []; };
var wordMatches = function (needle, word) {
    if (word.includes(needle))
        return true;
    var typos = needle.length >= 7 ? 2 : needle.length >= 4 ? 1 : 0;
    return typos > 0 && Math.abs(word.length - needle.length) <= typos && distance(needle, word) <= typos;
};
// Matching messages, best first: most query words found, then newest. Most of the words must be found.
var fuzzyFind = function (rows, query) {
    var needles = __spreadArray([], new Set(wordsOf(query)), true);
    if (needles.length === 0)
        return [];
    var needed = Math.max(1, Math.ceil(needles.length * 0.7));
    return rows
        .map(function (row, index) {
        var words = new Set(wordsOf(row.text));
        var score = needles.filter(function (needle) { return __spreadArray([], words, true).some(function (word) { return wordMatches(needle, word); }); }).length;
        return { row: row, index: index, score: score };
    })
        .filter(function (one) { return one.score >= needed && one.row.uuid; })
        .sort(function (a, b) { return b.score - a.score || b.index - a.index; })
        .map(function (one) { return one.row; });
};
// The sentence or line of a message its source words best match: what the item said, for the curator to judge later.
var DETAIL_MAX = 300;
var detailOf = function (text, source) {
    var needles = __spreadArray([], new Set(wordsOf(source)), true);
    var parts = clean(text)
        .split(/\n+|(?<=[\p{Ll}\p{N})"'][.?!])\s+/u)
        .map(function (one) { return one.replace(/[*`#|]+/g, ' ').replace(/\s+/g, ' ').trim(); })
        .filter(Boolean);
    var best = '';
    var bestScore = 0;
    var _loop_1 = function (part) {
        var _a;
        var words = wordsOf(part);
        var score = needles.filter(function (needle) { return words.some(function (word) { return wordMatches(needle, word); }); }).length;
        if (score > bestScore)
            _a = [part, score], best = _a[0], bestScore = _a[1];
    };
    for (var _i = 0, parts_1 = parts; _i < parts_1.length; _i++) {
        var part = parts_1[_i];
        _loop_1(part);
    }
    return best ? oneLine(best, DETAIL_MAX) : undefined;
};
// Where each new item is stated: the message its source words best match, else the latest reply.
var sourceAnchors = function ($, sources) { return __awaiter(void 0, void 0, void 0, function () {
    var rows, searchable, fallback;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.session.messages({ last: SEARCH_DEPTH })];
            case 1:
                rows = _a.sent();
                searchable = Array.isArray(rows) ? rows.filter(isSearchable) : [];
                return [4 /*yield*/, lastReplyAnchor($)];
            case 2:
                fallback = _a.sent();
                return [2 /*return*/, sources.map(function (source) {
                        var _a;
                        var row = source.trim() ? fuzzyFind(searchable, source)[0] : undefined;
                        return { anchor: (_a = row === null || row === void 0 ? void 0 : row.uuid) !== null && _a !== void 0 ? _a : fallback, detail: row ? detailOf(row.text, source) : undefined };
                    })];
        }
    });
}); };
var showPane = function ($) { return $.ui.open({ id: PANE, title: 'Pinned' }); };
var viewPr = function ($, ref) { return __awaiter(void 0, void 0, void 0, function () {
    var ran;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.process.run(['gh', 'pr', 'view', ref, '--json', 'number,title,state,url,headRefName'], {
                    timeoutMs: 20000,
                })];
            case 1:
                ran = _a.sent();
                if (ran.exitCode !== 0)
                    return [2 /*return*/, undefined];
                try {
                    return [2 /*return*/, JSON.parse(ran.stdout)];
                }
                catch (_b) {
                    return [2 /*return*/, undefined];
                }
                return [2 /*return*/];
        }
    });
}); };
var currentBranch = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var ran;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.process.run(['git', 'branch', '--show-current'], { timeoutMs: 10000 })];
            case 1:
                ran = _a.sent();
                return [2 /*return*/, ran.exitCode === 0 ? ran.stdout.trim() : ''];
        }
    });
}); };
var addPr = function ($, url, anchor) { return __awaiter(void 0, void 0, void 0, function () {
    var pr, text, branch, _a, id;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, viewPr($, url)];
            case 1:
                pr = _c.sent();
                text = pr ? "[#".concat(pr.number, " ").concat(oneLine(pr.title, 120), "](").concat(pr.url, ")") : "[".concat(url, "](").concat(url, ")");
                if (!((_b = pr === null || pr === void 0 ? void 0 : pr.headRefName) !== null && _b !== void 0)) return [3 /*break*/, 2];
                _a = _b;
                return [3 /*break*/, 4];
            case 2: return [4 /*yield*/, currentBranch($)];
            case 3:
                _a = (_c.sent());
                _c.label = 4;
            case 4:
                branch = _a;
                return [4 /*yield*/, newId($)];
            case 5:
                id = _c.sent();
                return [4 /*yield*/, setBoard($, function (list) {
                        if (list.some(function (one) { return one.kind === 'pr' && one.prUrl === url; }))
                            return list;
                        // A review that ran before the PR existed moves onto the PR's pin.
                        var before = list.find(function (one) { return one.kind === 'review' && one.branch === branch; });
                        var pin = { id: id, kind: 'pr', text: text, isMarkdown: true, prUrl: url, branch: branch, review: before === null || before === void 0 ? void 0 : before.review, anchor: anchor };
                        return __spreadArray(__spreadArray([], list.filter(function (one) { return one !== before; }), true), [pin], false);
                    })];
            case 6:
                _c.sent();
                return [4 /*yield*/, showPane($)];
            case 7:
                _c.sent();
                return [2 /*return*/];
        }
    });
}); };
// Drops merged or closed PRs.
var pollPrs = function ($) { return __awaiter(void 0, void 0, void 0, function () {
    var prPins, _loop_2, _i, prPins_1, pin;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, (0, claude_code_1.read)($, board)];
            case 1:
                prPins = (_b.sent()).filter(function (one) { return one.kind === 'pr' && one.prUrl; });
                _loop_2 = function (pin) {
                    var url, pr;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                url = (_a = pin.prUrl) !== null && _a !== void 0 ? _a : '';
                                return [4 /*yield*/, viewPr($, url)
                                    // The PR goes with every item about it.
                                ];
                            case 1:
                                pr = _c.sent();
                                if (!(pr && pr.state !== 'OPEN')) return [3 /*break*/, 3];
                                return [4 /*yield*/, setBoard($, function (list) { return list.filter(function (one) { return one.prUrl !== url && one.aboutPr !== url; }); })];
                            case 2:
                                _c.sent();
                                _c.label = 3;
                            case 3: return [2 /*return*/];
                        }
                    });
                };
                _i = 0, prPins_1 = prPins;
                _b.label = 2;
            case 2:
                if (!(_i < prPins_1.length)) return [3 /*break*/, 5];
                pin = prPins_1[_i];
                return [5 /*yield**/, _loop_2(pin)];
            case 3:
                _b.sent();
                _b.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/];
        }
    });
}); };
// Which pin a review is about: a PR the hint names, else the newest PR, else the branch's review pin.
var reviewTarget = function ($, hint) { return __awaiter(void 0, void 0, void 0, function () {
    var list, prs, named, branch, existing, id, pin;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, (0, claude_code_1.read)($, board)];
            case 1:
                list = _a.sent();
                prs = list.filter(function (one) { return one.kind === 'pr'; });
                named = prs.find(function (one) {
                    var _a, _b;
                    var number = (_b = (_a = one.prUrl) === null || _a === void 0 ? void 0 : _a.match(/\/pull\/(\d+)/)) === null || _b === void 0 ? void 0 : _b[1];
                    return (one.prUrl && hint.includes(one.prUrl)) || (number && new RegExp("#".concat(number, "\\b|PR ").concat(number, "\\b"), 'i').test(hint));
                });
                if (named !== null && named !== void 0 ? named : prs.at(-1))
                    return [2 /*return*/, (named !== null && named !== void 0 ? named : prs.at(-1)).id];
                return [4 /*yield*/, currentBranch($)];
            case 2:
                branch = _a.sent();
                existing = list.find(function (one) { return one.kind === 'review' && one.branch === branch; });
                if (existing)
                    return [2 /*return*/, existing.id];
                return [4 /*yield*/, newId($)];
            case 3:
                id = _a.sent();
                pin = { id: id, kind: 'review', text: "Review: ".concat(branch || 'current work'), isMarkdown: false, branch: branch };
                return [4 /*yield*/, setBoard($, function (all) { return __spreadArray(__spreadArray([], all, true), [pin], false); })];
            case 4:
                _a.sent();
                return [2 /*return*/, id];
        }
    });
}); };
// One review round per main-loop turn: reviewers in the same turn merge; a verified report replaces.
var recordRound = function ($, hint, found, mode, anchor) { return __awaiter(void 0, void 0, void 0, function () {
    var target, findings, _i, found_1, one, _a, _b, _c;
    var _d;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0: return [4 /*yield*/, reviewTarget($, hint)];
            case 1:
                target = _f.sent();
                findings = [];
                _i = 0, found_1 = found;
                _f.label = 2;
            case 2:
                if (!(_i < found_1.length)) return [3 /*break*/, 5];
                one = found_1[_i];
                _b = (_a = findings).push;
                _d = {};
                _c = "f".concat;
                return [4 /*yield*/, newId($)];
            case 3:
                _b.apply(_a, [(_d.id = _c.apply("f", [_f.sent()]), _d.title = oneLine(one.title, 60), _d.severity = one.severity, _d.isOpen = (_e = one.isOpen) !== null && _e !== void 0 ? _e : true, _d)]);
                _f.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [4 /*yield*/, setBoard($, function (list) {
                    return list.map(function (pin) {
                        var _a, _b;
                        if (pin.id !== target)
                            return pin;
                        var before = pin.review;
                        var sameRound = before !== undefined && before.roundTurn === currentTurn && currentTurn !== '';
                        var review = sameRound
                            ? __assign(__assign({}, before), { findings: mode === 'merge' ? __spreadArray(__spreadArray([], before.findings, true), findings, true) : findings, anchor: anchor !== null && anchor !== void 0 ? anchor : before.anchor }) : { rounds: ((_a = before === null || before === void 0 ? void 0 : before.rounds) !== null && _a !== void 0 ? _a : 0) + 1, findings: findings, roundTurn: currentTurn, anchor: anchor };
                        return __assign(__assign({}, pin), { review: review, anchor: (_b = pin.anchor) !== null && _b !== void 0 ? _b : anchor });
                    });
                })];
            case 6:
                _f.sent();
                return [4 /*yield*/, showPane($)];
            case 7:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); };
var extractFindings = function ($, report) { return __awaiter(void 0, void 0, void 0, function () {
    var reply, raw;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.model.complete({
                    model: 'haiku',
                    system: EXTRACT_SYSTEM,
                    prompt: report.slice(0, 30000),
                    maxTokens: 1500,
                    effort: 'low',
                    timeoutMs: 20000,
                })];
            case 1:
                reply = _a.sent();
                raw = reply.isAnswered ? jsonOf(reply.text) : undefined;
                if (!raw || raw.notReview === true || !Array.isArray(raw.findings))
                    return [2 /*return*/, undefined];
                return [2 /*return*/, raw.findings
                        .filter(function (one) { return typeof (one === null || one === void 0 ? void 0 : one.title) === 'string'; })
                        .map(function (one) { return ({ title: one.title, severity: asSeverity(one.severity) }); })];
        }
    });
}); };
var register = function (on) {
    on('session.start', function ($, e, next) { return __awaiter(void 0, void 0, void 0, function () {
        var started;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    isHeadless = !e.isInteractive;
                    if (isHeadless)
                        return [2 /*return*/, next(e)];
                    return [4 /*yield*/, $.command.register({
                            name: 'pin',
                            description: "Pin the selected text, the newest message containing <words>, or Claude's last response",
                            argumentHint: '[words to find]',
                        })];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, $.command.register({
                            name: 'pin-find',
                            description: 'Jump to the message best matching <words> (fuzzy); run again to step to the next match',
                            argumentHint: '<words>',
                        })];
                case 2:
                    _a.sent();
                    return [4 /*yield*/, $.command.register({
                            name: 'pin-clear',
                            description: 'Remove every pin of this conversation and close the pane; "all" also wipes saved pins of every conversation',
                            argumentHint: '[all]',
                        })];
                case 3:
                    _a.sent();
                    return [4 /*yield*/, $.command.register({
                            name: 'pin-auto',
                            description: 'Toggle auto-pinning of PRs, review status, pending decisions and open items (on | off)',
                            argumentHint: '[on|off]',
                        })];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, $.command.register({
                            name: 'pin-note',
                            description: 'Write your own note at the top of the pins pane until you next write in the chat; no text writes the recap now; "clear" removes it',
                            argumentHint: '[text|clear]',
                        })];
                case 5:
                    _a.sent();
                    return [4 /*yield*/, next(e)];
                case 6:
                    started = _a.sent();
                    return [4 /*yield*/, restore($)];
                case 7:
                    if (!_a.sent()) return [3 /*break*/, 9];
                    return [4 /*yield*/, showPane($)];
                case 8:
                    _a.sent();
                    _a.label = 9;
                case 9:
                    $.clock.every(POLL_MS, function () {
                        void pollPrs($).catch(function () { return undefined; });
                    });
                    return [4 /*yield*/, $.clock.now()];
                case 10:
                    lastActive = _a.sent();
                    $.clock.every(IDLE_CHECK_MS, function () {
                        void checkIdle($).catch(function () { return undefined; });
                    });
                    return [2 /*return*/, started];
            }
        });
    }); });
    on('command.run', { command: 'pin' }, function ($, e) { return __awaiter(void 0, void 0, void 0, function () {
        var selected, _a, words, rows, messages, source, text, id, title, anchor, pin, opened, what;
        var _b, _c, _d, _e, _f;
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    _a = clean;
                    return [4 /*yield*/, $.ui.selection()];
                case 1:
                    selected = _a.apply(void 0, [(_c = (_b = (_g.sent())) === null || _b === void 0 ? void 0 : _b.text) !== null && _c !== void 0 ? _c : '']);
                    words = e.args.trim();
                    return [4 /*yield*/, $.session.messages({ last: SEARCH_DEPTH })
                        // Slash commands (this /pin among them) are rows too: never a match.
                    ];
                case 2:
                    rows = _g.sent();
                    messages = (Array.isArray(rows) ? rows : []).filter(isSearchable);
                    source = selected
                        ? findSelection(messages, selected)
                        : words
                            ? findWords(messages, words)
                            : messages.filter(function (one) { return one.role === 'assistant'; }).at(-1);
                    if (words && !selected && !source)
                        return [2 /*return*/, { text: "No message contains: ".concat(words) }];
                    text = selected || clean((_d = source === null || source === void 0 ? void 0 : source.text) !== null && _d !== void 0 ? _d : '');
                    if (text === '')
                        return [2 /*return*/, { text: 'Nothing to pin: no selection and no response yet.' }];
                    return [4 /*yield*/, newId($)];
                case 3:
                    id = _g.sent();
                    return [4 /*yield*/, titleOf($, text)];
                case 4:
                    title = _g.sent();
                    anchor = (_e = source === null || source === void 0 ? void 0 : source.uuid) !== null && _e !== void 0 ? _e : (_f = messages.filter(function (one) { return one.role === 'assistant'; }).at(-1)) === null || _f === void 0 ? void 0 : _f.uuid;
                    pin = { id: id, kind: 'manual', text: title, isMarkdown: false, anchor: anchor };
                    return [4 /*yield*/, setBoard($, function (list) { return (list.some(function (one) { return one.text === title; }) ? list : __spreadArray(__spreadArray([], list, true), [pin], false)); })];
                case 5:
                    _g.sent();
                    return [4 /*yield*/, showPane($)];
                case 6:
                    opened = _g.sent();
                    what = selected
                        ? source ? 'the selection' : "the selection (its message wasn't found, so jump goes to the last reply)"
                        : words ? "the message matching \"".concat(words, "\"") : "Claude's last response";
                    return [2 /*return*/, {
                            text: opened.isPlaced ? "Pinned ".concat(what, ": ").concat(title) : "Pinned, but the pane is not shown: ".concat(opened.reason),
                        }];
            }
        });
    }); });
    on('command.run', { command: 'pin-find' }, function ($, e) { return __awaiter(void 0, void 0, void 0, function () {
        var query, rows, messages, matches, match, where, denied;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    query = e.args.trim();
                    if (query === '')
                        return [2 /*return*/, { text: 'Usage: /pin-find <words>' }];
                    return [4 /*yield*/, $.session.messages({ last: SEARCH_DEPTH })];
                case 1:
                    rows = _a.sent();
                    messages = (Array.isArray(rows) ? rows : []).filter(isSearchable);
                    matches = fuzzyFind(messages, query);
                    if (matches.length === 0)
                        return [2 /*return*/, { text: "No message matches: ".concat(query) }
                            // The same words again step to the next match, wrapping round.
                        ];
                    // The same words again step to the next match, wrapping round.
                    findIndex = query.toLowerCase() === findQuery ? (findIndex + 1) % matches.length : 0;
                    findQuery = query.toLowerCase();
                    match = matches[findIndex];
                    where = "match ".concat(findIndex + 1, " of ").concat(matches.length, ": ").concat(oneLine(match.text, 80));
                    return [4 /*yield*/, $.ui
                            .scroll({ to: { requestId: match.uuid }, block: 'start' })
                            .then(function (moved) { return moved.deny; }, function (error) { return String(error); })];
                case 2:
                    denied = _a.sent();
                    return [2 /*return*/, { text: denied ? "Found ".concat(where, ", but can't jump there: ").concat(denied) : "\u21A9 ".concat(where) }];
            }
        });
    }); });
    on('command.run', { command: 'pin-clear' }, function ($, e) { return __awaiter(void 0, void 0, void 0, function () {
        var keys, _i, keys_2, one;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, setBoard($, function () { return []; })];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, $.ui.close({ id: PANE })];
                case 2:
                    _a.sent();
                    if (e.args.trim().toLowerCase() !== 'all')
                        return [2 /*return*/, { text: 'Unpinned everything in this conversation.' }];
                    return [4 /*yield*/, $.store.keys()];
                case 3:
                    keys = (_a.sent()).filter(function (one) { return one.startsWith(SAVED_PREFIX); });
                    _i = 0, keys_2 = keys;
                    _a.label = 4;
                case 4:
                    if (!(_i < keys_2.length)) return [3 /*break*/, 7];
                    one = keys_2[_i];
                    return [4 /*yield*/, $.store.delete(one)];
                case 5:
                    _a.sent();
                    _a.label = 6;
                case 6:
                    _i++;
                    return [3 /*break*/, 4];
                case 7: return [2 /*return*/, { text: "Unpinned everything and wiped saved pins of ".concat(keys.length, " conversation(s).") }];
            }
        });
    }); });
    on('command.run', { command: 'pin-auto' }, function ($, e) { return __awaiter(void 0, void 0, void 0, function () {
        var arg, isOn, _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    arg = e.args.trim().toLowerCase();
                    if (!(arg === 'on')) return [3 /*break*/, 1];
                    _a = true;
                    return [3 /*break*/, 5];
                case 1:
                    if (!(arg === 'off')) return [3 /*break*/, 2];
                    _b = false;
                    return [3 /*break*/, 4];
                case 2: return [4 /*yield*/, (0, claude_code_1.read)($, autopin)];
                case 3:
                    _b = !(_c.sent());
                    _c.label = 4;
                case 4:
                    _a = _b;
                    _c.label = 5;
                case 5:
                    isOn = _a;
                    return [4 /*yield*/, setAutopin($, function () { return isOn; })];
                case 6:
                    _c.sent();
                    return [2 /*return*/, {
                            text: isOn
                                ? 'Auto-pin on: PRs, review status, pending decisions and open items get pinned.'
                                : 'Auto-pin off.',
                        }];
            }
        });
    }); });
    // PRs: exact, from the gh commands that ran. Codex reviews run from Bash too.
    on('tool.call', { tool: 'Bash' }, function ($, e, next) { return __awaiter(void 0, void 0, void 0, function () {
        var ran, created, found;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, next(e)];
                case 1:
                    ran = _c.sent();
                    if (ran.deny !== undefined || ran.isError === true)
                        return [2 /*return*/, ran];
                    return [4 /*yield*/, (0, claude_code_1.read)($, autopin)];
                case 2:
                    if (!(_c.sent()))
                        return [2 /*return*/, ran];
                    if (!/\bgh\s+pr\s+(create|merge|close)\b/.test(e.command)) return [3 /*break*/, 7];
                    created = /\bgh\s+pr\s+create\b/.test(e.command) ? (_b = (_a = ran.text) === null || _a === void 0 ? void 0 : _a.match(PR_URL)) === null || _b === void 0 ? void 0 : _b[0] : undefined;
                    if (!created) return [3 /*break*/, 4];
                    return [4 /*yield*/, addPr($, created, e.tool_use_id)];
                case 3:
                    _c.sent();
                    return [3 /*break*/, 6];
                case 4: return [4 /*yield*/, pollPrs($)];
                case 5:
                    _c.sent();
                    _c.label = 6;
                case 6: return [3 /*break*/, 10];
                case 7:
                    if (!(/\bcodex\b[\s\S]*\breview\b/i.test(e.command) && ran.text)) return [3 /*break*/, 10];
                    return [4 /*yield*/, extractFindings($, ran.text)];
                case 8:
                    found = _c.sent();
                    if (!found) return [3 /*break*/, 10];
                    return [4 /*yield*/, recordRound($, "".concat(e.command, "\n").concat(ran.text.slice(0, 2000)), found, 'merge', e.tool_use_id)];
                case 9:
                    _c.sent();
                    _c.label = 10;
                case 10: return [2 /*return*/, ran];
            }
        });
    }); });
    // A review subagent's report: its findings, counted by Haiku.
    on('tool.call', { tool: 'Agent' }, function ($, e, next) { return __awaiter(void 0, void 0, void 0, function () {
        var ran, about, _a, found;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, next(e)];
                case 1:
                    ran = _c.sent();
                    if (ran.deny !== undefined || ran.isError === true || !ran.text)
                        return [2 /*return*/, ran];
                    about = "".concat(e.description, "\n").concat((_b = e.subagent_type) !== null && _b !== void 0 ? _b : '', "\n").concat(e.prompt.slice(0, 500));
                    _a = !REVIEW_HINT.test(about);
                    if (_a) return [3 /*break*/, 3];
                    return [4 /*yield*/, (0, claude_code_1.read)($, autopin)];
                case 2:
                    _a = !(_c.sent());
                    _c.label = 3;
                case 3:
                    if (_a)
                        return [2 /*return*/, ran];
                    return [4 /*yield*/, extractFindings($, ran.text)];
                case 4:
                    found = _c.sent();
                    if (!found) return [3 /*break*/, 6];
                    return [4 /*yield*/, recordRound($, "".concat(e.description, "\n").concat(e.prompt), found, 'merge', e.tool_use_id)];
                case 5:
                    _c.sent();
                    _c.label = 6;
                case 6: return [2 /*return*/, ran];
            }
        });
    }); });
    // /code-review's verified list: exact severities. A re-report with outcomes marks fixes.
    on('tool.call', { tool: 'ReportFindings' }, function ($, e, next) { return __awaiter(void 0, void 0, void 0, function () {
        var ran, _a, isReReport, found, hint, target_1, findings_1, _i, found_2, one, _b, _c, _d;
        var _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0: return [4 /*yield*/, next(e)];
                case 1:
                    ran = _f.sent();
                    _a = ran.deny !== undefined || ran.isError === true;
                    if (_a) return [3 /*break*/, 3];
                    return [4 /*yield*/, (0, claude_code_1.read)($, autopin)];
                case 2:
                    _a = !(_f.sent());
                    _f.label = 3;
                case 3:
                    if (_a)
                        return [2 /*return*/, ran];
                    isReReport = e.findings.length > 0 && e.findings.every(function (one) { return one.outcome !== undefined; });
                    found = e.findings.map(function (one) {
                        var _a;
                        return ({
                            title: (_a = one.short_summary) !== null && _a !== void 0 ? _a : one.summary,
                            severity: fromReportSeverity(one.severity),
                            isOpen: one.outcome === undefined,
                        });
                    });
                    hint = e.findings.map(function (one) { return one.file; }).join(' ');
                    if (!isReReport) return [3 /*break*/, 10];
                    return [4 /*yield*/, reviewTarget($, hint)];
                case 4:
                    target_1 = _f.sent();
                    findings_1 = [];
                    _i = 0, found_2 = found;
                    _f.label = 5;
                case 5:
                    if (!(_i < found_2.length)) return [3 /*break*/, 8];
                    one = found_2[_i];
                    _c = (_b = findings_1).push;
                    _e = {};
                    _d = "f".concat;
                    return [4 /*yield*/, newId($)];
                case 6:
                    _c.apply(_b, [__assign.apply(void 0, [(_e.id = _d.apply("f", [_f.sent()]), _e), one])]);
                    _f.label = 7;
                case 7:
                    _i++;
                    return [3 /*break*/, 5];
                case 8: return [4 /*yield*/, setBoard($, function (list) {
                        return list.map(function (pin) {
                            return pin.id === target_1 && pin.review ? __assign(__assign({}, pin), { review: __assign(__assign({}, pin.review), { findings: findings_1 }) }) : pin;
                        });
                    })];
                case 9:
                    _f.sent();
                    return [3 /*break*/, 12];
                case 10: return [4 /*yield*/, recordRound($, hint, found, 'replace', e.tool_use_id)];
                case 11:
                    _f.sent();
                    _f.label = 12;
                case 12: return [2 /*return*/, ran];
            }
        });
    }); });
    on('command.run', { command: 'pin-note' }, function ($, e) { return __awaiter(void 0, void 0, void 0, function () {
        var text;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    text = oneLine(e.args, 400);
                    if (!(text.toLowerCase() === 'clear')) return [3 /*break*/, 2];
                    return [4 /*yield*/, setRecap($, function () { return null; })];
                case 1:
                    _a.sent();
                    return [2 /*return*/, { text: 'Note cleared.' }];
                case 2:
                    if (!!text) return [3 /*break*/, 4];
                    return [4 /*yield*/, makeRecap($, true)];
                case 3: return [2 /*return*/, (_a.sent())
                        ? { text: 'Recap written at the top of the pins pane.' }
                        : { text: "Couldn't write a recap now (no messages yet, one is already being written, or Haiku didn't answer)." }];
                case 4: return [4 /*yield*/, setRecap($, function () { return ({ text: text, isNote: true, isWhileRunning: false }); })];
                case 5:
                    _a.sent();
                    return [4 /*yield*/, showPane($)];
                case 6:
                    _a.sent();
                    return [2 /*return*/, { text: 'Note set: it stays at the top of the pins pane until you next write in the chat.' }];
            }
        });
    }); });
    // Writing in the chat ends the recap or note, and restarts the idle clock.
    on('prompt.submit', function ($, e, next) { return __awaiter(void 0, void 0, void 0, function () {
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (!(!e.isMeta && ((_a = e.command) === null || _a === void 0 ? void 0 : _a.name) !== 'pin-note')) return [3 /*break*/, 4];
                    return [4 /*yield*/, $.clock.now()];
                case 1:
                    lastActive = _b.sent();
                    return [4 /*yield*/, (0, claude_code_1.read)($, recap)];
                case 2:
                    if (!_b.sent()) return [3 /*break*/, 4];
                    return [4 /*yield*/, setRecap($, function () { return null; })];
                case 3:
                    _b.sent();
                    _b.label = 4;
                case 4: return [2 /*return*/, next(e)];
            }
        });
    }); });
    on('turn.start', function ($, e, next) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            if (!e.agentId) {
                isRunning = true;
                currentTurn = e.turnId;
                if (e.text.trim() !== '')
                    prompts.set(e.turnId, e.text);
            }
            return [2 /*return*/, next(e)];
        });
    }); });
    // Decisions, open items and fixed findings: judged by Haiku at each main-loop turn end.
    on('turn.complete', function ($, e, next) { return __awaiter(void 0, void 0, void 0, function () {
        var result, prompt, previousAnswer, list, curated, openFindings, previous, prNumber, tracked, reply, ops, anchors, _a, added, _loop_3, _i, _b, _c, index, one;
        var _d, _e, _f, _g;
        return __generator(this, function (_h) {
            switch (_h.label) {
                case 0: return [4 /*yield*/, next(e)];
                case 1:
                    result = _h.sent();
                    if (isHeadless)
                        return [2 /*return*/, result];
                    prompt = prompts.get(e.turnId);
                    prompts.delete(e.turnId);
                    if (!!e.agentId) return [3 /*break*/, 4];
                    isRunning = false;
                    return [4 /*yield*/, (0, claude_code_1.read)($, recap)];
                case 2:
                    if (!((_d = (_h.sent())) === null || _d === void 0 ? void 0 : _d.isWhileRunning)) return [3 /*break*/, 4];
                    return [4 /*yield*/, makeRecap($).catch(function () { return undefined; })];
                case 3:
                    _h.sent();
                    _h.label = 4;
                case 4:
                    if (e.agentId || e.reason !== 'answer')
                        return [2 /*return*/, result];
                    previousAnswer = lastAnswer;
                    lastAnswer = e.answer;
                    return [4 /*yield*/, (0, claude_code_1.read)($, autopin)];
                case 5:
                    if (!(_h.sent()))
                        return [2 /*return*/, result];
                    return [4 /*yield*/, (0, claude_code_1.read)($, board)];
                case 6:
                    list = _h.sent();
                    curated = list.filter(function (one) { return one.kind === 'decision' || one.kind === 'open'; });
                    openFindings = list.flatMap(function (pin) { var _a, _b; return ((_b = (_a = pin.review) === null || _a === void 0 ? void 0 : _a.findings) !== null && _b !== void 0 ? _b : []).filter(function (one) { return one.isOpen; }).map(function (one) { return "- ".concat(one.id, " [").concat(one.severity, "] ").concat(one.title, " (").concat(pin.text, ")"); }); });
                    previous = lastPrompt;
                    if (prompt)
                        lastPrompt = prompt;
                    prNumber = function (url) { var _a, _b; return Number((_b = (_a = url === null || url === void 0 ? void 0 : url.match(/\/pull\/(\d+)/)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : NaN); };
                    tracked = list.filter(function (one) { return one.kind === 'pr' && one.prUrl; });
                    return [4 /*yield*/, $.model.complete({
                            model: 'haiku',
                            system: CURATOR_SYSTEM,
                            prompt: [
                                "Tracked PRs:\n".concat(tracked.map(function (one) { return "- #".concat(prNumber(one.prUrl), " ").concat(oneLine(one.text.replace(/^\[#\d+ |\]\(.*$/g, ''), 100)); }).join('\n') || '(none)'),
                                "Current pins (you may remove these by id):\n".concat(curated.map(function (one) { return "- ".concat(one.id, " [").concat(one.kind, "]").concat(one.aboutPr ? " (PR #".concat(prNumber(one.aboutPr), ")") : '', " ").concat(one.text).concat(one.detail ? " (stated as: \"".concat(one.detail, "\")") : ''); }).join('\n') || '(none)'),
                                "Open review findings (mark fixed by id):\n".concat(openFindings.join('\n') || '(none)'),
                                "Previous user prompt:\n".concat(oneLine(previous, 1500) || '(none)'),
                                "End of the assistant's previous reply (the latest user prompt answers it):\n".concat(clean(previousAnswer).slice(-800) || '(none)'),
                                "Latest user prompt:\n".concat(oneLine(prompt !== null && prompt !== void 0 ? prompt : '', 1500) || '(continuation)'),
                                "Assistant's latest reply:\n".concat(clean(e.answer).slice(0, 8000)),
                            ].join('\n\n'),
                            maxTokens: 600,
                            effort: 'low',
                            timeoutMs: 15000,
                        })];
                case 7:
                    reply = _h.sent();
                    if (!reply.isAnswered)
                        return [2 /*return*/, result];
                    ops = parseOps(reply.text);
                    if (ops.add.length === 0 && ops.remove.length === 0 && ops.fixed.length === 0)
                        return [2 /*return*/, result];
                    if (!(ops.add.length > 0)) return [3 /*break*/, 9];
                    return [4 /*yield*/, sourceAnchors($, ops.add.map(function (one) { return one.source; }))];
                case 8:
                    _a = _h.sent();
                    return [3 /*break*/, 10];
                case 9:
                    _a = [];
                    _h.label = 10;
                case 10:
                    anchors = _a;
                    added = [];
                    _loop_3 = function (index, one) {
                        var _j, _k;
                        var _l;
                        return __generator(this, function (_m) {
                            switch (_m.label) {
                                case 0:
                                    _k = (_j = added).push;
                                    _l = {};
                                    return [4 /*yield*/, newId($)];
                                case 1:
                                    _k.apply(_j, [(_l.id = _m.sent(),
                                            _l.kind = one.kind,
                                            _l.text = oneLine(one.text, 60),
                                            _l.isMarkdown = false,
                                            _l.anchor = (_e = anchors[index]) === null || _e === void 0 ? void 0 : _e.anchor,
                                            _l.detail = (_f = anchors[index]) === null || _f === void 0 ? void 0 : _f.detail,
                                            _l.aboutPr = (_g = tracked.find(function (pr) { return one.pr !== undefined && prNumber(pr.prUrl) === one.pr; })) === null || _g === void 0 ? void 0 : _g.prUrl,
                                            _l)]);
                                    return [2 /*return*/];
                            }
                        });
                    };
                    _i = 0, _b = ops.add.entries();
                    _h.label = 11;
                case 11:
                    if (!(_i < _b.length)) return [3 /*break*/, 14];
                    _c = _b[_i], index = _c[0], one = _c[1];
                    return [5 /*yield**/, _loop_3(index, one)];
                case 12:
                    _h.sent();
                    _h.label = 13;
                case 13:
                    _i++;
                    return [3 /*break*/, 11];
                case 14: return [4 /*yield*/, setBoard($, function (all) {
                        var kept = __spreadArray(__spreadArray([], all.filter(function (one) { return !ops.remove.includes(one.id); }), true), added, true).map(function (pin) {
                            return pin.review
                                ? __assign(__assign({}, pin), { review: __assign(__assign({}, pin.review), { findings: pin.review.findings.map(function (one) { return (ops.fixed.includes(one.id) ? __assign(__assign({}, one), { isOpen: false }) : one); }) }) }) : pin;
                        });
                        // Items about a PR: its newest few. The rest: capped per kind.
                        var prUrls = new Set(kept.flatMap(function (one) { return (one.kind === 'pr' && one.prUrl ? [one.prUrl] : []); }));
                        var isUnderPr = function (pin) { return pin.aboutPr !== undefined && prUrls.has(pin.aboutPr); };
                        var cap = function (kind, max) { return kept.filter(function (one) { return one.kind === kind && !isUnderPr(one); }).slice(-max); };
                        return __spreadArray(__spreadArray(__spreadArray(__spreadArray([], kept.filter(function (one) { return one.kind === 'pr' || one.kind === 'review' || one.kind === 'manual'; }), true), __spreadArray([], prUrls, true).flatMap(function (url) { return kept.filter(function (one) { return isUnderPr(one) && one.aboutPr === url; }).slice(-MAX_PER_PR); }), true), cap('decision', MAX_DECISIONS), true), cap('open', MAX_OPEN), true);
                    })];
                case 15:
                    _h.sent();
                    if (!(added.length > 0)) return [3 /*break*/, 17];
                    return [4 /*yield*/, showPane($)];
                case 16:
                    _h.sent();
                    _h.label = 17;
                case 17: return [2 /*return*/, result];
            }
        });
    }); });
    on('ui.render', { component: 'Pane', requestId: PANE }, function ($, e) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, Box, Button, Markdown, Text, list, isAutoOn, note, kinds, prUrls, isUnderPr, jump, unpin;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = $.ui.resolve(e), Box = _a.Box, Button = _a.Button, Markdown = _a.Markdown, Text = _a.Text;
                    return [4 /*yield*/, (0, claude_code_1.read)($, board)];
                case 1:
                    list = _b.sent();
                    return [4 /*yield*/, (0, claude_code_1.read)($, autopin)];
                case 2:
                    isAutoOn = _b.sent();
                    return [4 /*yield*/, (0, claude_code_1.read)($, recap)];
                case 3:
                    note = _b.sent();
                    kinds = ['pr', 'review', 'decision', 'open', 'manual'];
                    prUrls = new Set(list.flatMap(function (one) { return (one.kind === 'pr' && one.prUrl ? [one.prUrl] : []); }));
                    isUnderPr = function (pin) { return pin.aboutPr !== undefined && prUrls.has(pin.aboutPr); };
                    jump = function (key, anchor) { return (<Button key={key} plain dimColor label="↩ jump" onPress={function () { return __awaiter(void 0, void 0, void 0, function () {
                            var moved;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, $.ui.scroll({ to: { requestId: anchor }, block: 'start' })];
                                    case 1:
                                        moved = _a.sent();
                                        if (moved.deny)
                                            $.ui.toast("Can't jump there: ".concat(moved.deny));
                                        return [2 /*return*/];
                                }
                            });
                        }); }}/>); };
                    unpin = function (pin) { return (<Button key={"unpin:".concat(pin.id)} plain dimColor label="✕ unpin" onPress={function () { return setBoard($, function (all) { return all.filter(function (one) { return one.id !== pin.id; }); }); }}/>); };
                    return [2 /*return*/, (<Box flexDirection="column">
        {note && (<Box flexDirection="column" marginBottom={1} borderStyle="round" paddingX={1}>
            <Box flexDirection="row" gap={2}>
              <Text bold>{note.isNote ? '📝 Your note' : '⏸ Where you left off'}</Text>
              <Button key="recap:clear" plain dimColor label="✕ clear" onPress={function () { return setRecap($, function () { return null; }); }}/>
            </Box>
            <Text>{note.text}</Text>
            <Text dimColor>clears when you write in the chat</Text>
          </Box>)}
        {isAutoOn && (<Box marginBottom={1}>
            <Text dimColor>auto-pin on</Text>
          </Box>)}
        {list.length === 0 && <Text dimColor>Nothing pinned. Run /pin or /pin-auto.</Text>}
        {kinds
                                .filter(function (kind) { return list.some(function (one) { return one.kind === kind && !isUnderPr(one); }); })
                                .map(function (kind) { return (<Box flexDirection="column" marginBottom={1}>
              <Text bold>{LABELS[kind]}</Text>
              {list
                                    .filter(function (one) { return one.kind === kind && !isUnderPr(one); })
                                    .map(function (pin) { return (<Box flexDirection="column" marginTop={1}>
                    {pin.isMarkdown ? <Markdown text={pin.text}/> : <Text>{pin.text}</Text>}
                    {pin.review && (<Box flexDirection="row" gap={2}>
                        <Text dimColor>{"  ".concat(reviewStatus(pin.review))}</Text>
                        {pin.review.anchor && jump("review:".concat(pin.id), pin.review.anchor)}
                      </Box>)}
                    <Box flexDirection="row" gap={2}>
                      {pin.anchor && jump("jump:".concat(pin.id), pin.anchor)}
                      {unpin(pin)}
                    </Box>
                    {list
                                        .filter(function (one) { return pin.prUrl !== undefined && one.aboutPr === pin.prUrl; })
                                        .map(function (item) { return (<Box flexDirection="column" marginTop={1} paddingLeft={2}>
                          <Text>{"".concat(item.kind === 'decision' ? '❓' : '•', " ").concat(item.text)}</Text>
                          <Box flexDirection="row" gap={2} paddingLeft={2}>
                            {item.anchor && jump("jump:".concat(item.id), item.anchor)}
                            {unpin(item)}
                          </Box>
                        </Box>); })}
                  </Box>); })}
            </Box>); })}
      </Box>)];
            }
        });
    }); });
};
exports.register = register;
