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
var testing_1 = require("claude-code/testing");
var PANE = {
    plugin: 'pin-message-plus',
    component: 'Pane',
    requestId: 'pins',
    props: {
        title: 'Pinned',
        isFocused: false,
        bodyColumns: 40,
        placement: 'dock',
        scroll: { offset: 0, bodyRows: 20 },
        view: {},
    },
};
var run = function (command, args) {
    if (args === void 0) { args = ''; }
    return ({
        command: command,
        args: args,
        origin: { kind: 'composer' },
        presentation: { isFullscreen: true, columns: 160 },
    });
};
// An in-memory $.store, seeded with what an earlier run saved.
var fakeStore = function (on, seed) {
    if (seed === void 0) { seed = {}; }
    var data = new Map(Object.entries(seed));
    on('store.get', function (_$, e) { return ({ value: data.get(e.key) }); });
    on('store.set', function (_$, e) { return (data.set(e.key, e.value), { value: undefined }); });
    on('store.delete', function (_$, e) { return (data.delete(e.key), { value: undefined }); });
    on('store.keys', function () { return ({ value: __spreadArray([], data.keys(), true) }); });
    return data;
};
var usage = { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
(0, testing_1.test)('pins a title of the last response or selection, jumps to it, and unpins one', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var selection, _a, ui, _b, _c, _d, buttons, unpins, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                on('clock.now', function () { return ({ value: 1000 }); });
                on('session.id', function () { return ({ value: 's1' }); });
                fakeStore(on);
                on('ui.selection', function () { return ({ value: selection }); });
                on('ui.open', function () { return ({ value: { isPlaced: true } }); });
                on('ui.close', function () { return ({ value: undefined }); });
                on('model.complete', function (_$, e) { return ({
                    value: { isAnswered: true, text: e.prompt.startsWith('# The plan') ? 'Rollout plan' : 'Math note', usage: usage },
                }); });
                on('session.messages', function () { return ({
                    value: [
                        { role: 'user', text: 'plan it', toolUses: [], uuid: 'u1' },
                        { role: 'assistant', text: '# The plan\n1. a\n2. b', toolUses: [], uuid: 'm1' },
                        { role: 'assistant', text: '', toolUses: [], uuid: 'm2' },
                    ],
                }); });
                return [4 /*yield*/, $.command.run(run('pin-clear'))];
            case 1:
                _f.sent();
                selection = undefined;
                return [4 /*yield*/, $.command.run(run('pin'))];
            case 2:
                _f.sent();
                return [4 /*yield*/, $.command.run(run('pin'))]; // the same title twice is one pin
            case 3:
                _f.sent(); // the same title twice is one pin
                selection = { text: 'a * b * c' };
                _a = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin'))];
            case 4:
                _a.apply(void 0, [(_f.sent()).text]).toContain('Pinned the selection');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
            case 5:
                ui = _f.sent();
                _b = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Rollout plan' })];
            case 6:
                _b.apply(void 0, [_f.sent()]).toBeDefined();
                _c = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Math note' })];
            case 7:
                _c.apply(void 0, [_f.sent()]).toBeDefined();
                _d = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Markdown' })];
            case 8:
                _d.apply(void 0, [_f.sent()]).toBeUndefined();
                return [4 /*yield*/, ui.findAll({ type: 'Button' })
                    // Transcript scrolling needs a live session; here only that each pin offers the jump.
                ];
            case 9:
                buttons = _f.sent();
                // Transcript scrolling needs a live session; here only that each pin offers the jump.
                (0, testing_1.expect)(buttons.filter(function (one) { return String(one.key).startsWith('jump:'); })).toHaveLength(2);
                unpins = buttons.filter(function (one) { return String(one.key).startsWith('unpin:'); });
                (0, testing_1.expect)(unpins).toHaveLength(2);
                return [4 /*yield*/, ui.press({ key: unpins[0].key })];
            case 10:
                _f.sent();
                _e = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Rollout plan' })];
            case 11:
                _e.apply(void 0, [_f.sent()]).toBeUndefined();
                return [4 /*yield*/, ui.unmount()];
            case 12:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('pins a created PR, unpins it once merged; curator pins one item per section and anchors each where stated', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var URL, prState, curatorReply, curatorPrompts, data, ui, _a, _b, _c, _d, _e, anchors, _f, _g, _h;
    var _j;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                URL = 'https://github.com/acme/app/pull/42';
                prState = 'OPEN';
                curatorReply = '{"add":[],"remove":[]}';
                curatorPrompts = [];
                on('clock.now', function () { return ({ value: 1000 }); });
                on('session.id', function () { return ({ value: 's1' }); });
                data = fakeStore(on);
                on('ui.open', function () { return ({ value: { isPlaced: true } }); });
                on('ui.close', function () { return ({ value: undefined }); });
                on('process.run', function (_$, e) {
                    return e.argv[1] === 'pr'
                        ? { value: { exitCode: 0, stderr: '', stdout: JSON.stringify({ number: 42, title: 'Add flag', state: prState, url: URL, reviews: [], comments: [] }) } }
                        : { value: { exitCode: 0, stderr: '', stdout: 'me\n' } };
                });
                on('model.complete', function (_$, e) { return (curatorPrompts.push(e.prompt), { value: { isAnswered: true, text: curatorReply, usage: usage } }); });
                on('turn.start', function (_$, e) { return ({ turnId: e.turnId }); });
                on('session.messages', function () { return ({
                    value: [
                        { role: 'assistant', text: 'A. Docs gaps to post.\nB. Prompt diff v14 to v17.\n[Q1] Post A as PR comments?', toolUses: [], uuid: 'm1' },
                        { role: 'user', text: 'so what remains is I review B and D', toolUses: [], uuid: 'u2' },
                        { role: 'assistant', text: 'Yes, B and D.', toolUses: [], uuid: 'm3' },
                    ],
                }); });
                on('turn.complete', function (_$, e) { return ({ text: e.answer }); });
                on('tool.call', function (_$, e) { return ({ result: {}, text: e.command.includes('create') ? "Created ".concat(URL) : 'ok' }); });
                return [4 /*yield*/, $.command.run(run('pin-auto', 'on'))];
            case 1:
                _k.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', command: 'gh pr create --title "Add flag"' })];
            case 2:
                _k.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
            case 3:
                ui = _k.sent();
                _a = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Markdown' })];
            case 4:
                _a.apply(void 0, [(_j = (_k.sent())) === null || _j === void 0 ? void 0 : _j.props.text]).toBe("[#42 Add flag](".concat(URL, ")"));
                _b = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Open PRs' })];
            case 5:
                _b.apply(void 0, [_k.sent()]).toBeDefined();
                return [4 /*yield*/, ui.unmount()
                    // A multi-part reply: one pin per section, each anchored on the message its source words come from.
                ];
            case 6:
                _k.sent();
                // A multi-part reply: one pin per section, each anchored on the message its source words come from.
                curatorReply = JSON.stringify({
                    add: [
                        { kind: 'decision', text: 'Decide: post A as PR comments', source: 'Post A as PR comments' },
                        { kind: 'open', text: 'Review B: prompt diff', source: 'Prompt diff v14 to v17' },
                        { kind: 'open', text: 'Review D', source: 'what remains is I review B and D' },
                        { kind: 'open', text: 'No source', source: '' },
                    ],
                    remove: [],
                });
                return [4 /*yield*/, $.turn.start({ turnId: 't1', text: 'review his PR' })];
            case 7:
                _k.sent();
                return [4 /*yield*/, $.turn.complete({ turnId: 't1', answer: 'A. … [Q1] Post A as PR comments?', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 8:
                _k.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
            case 9:
                ui = _k.sent();
                _c = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Needs decision' })];
            case 10:
                _c.apply(void 0, [_k.sent()]).toBeDefined();
                _d = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Open items' })];
            case 11:
                _d.apply(void 0, [_k.sent()]).toBeDefined();
                _e = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Review B: prompt diff' })];
            case 12:
                _e.apply(void 0, [_k.sent()]).toBeDefined();
                return [4 /*yield*/, ui.unmount()];
            case 13:
                _k.sent();
                anchors = Object.fromEntries(data.get('session:s1').board.map(function (pin) { return [pin.text, pin.anchor]; }));
                (0, testing_1.expect)(anchors['Decide: post A as PR comments']).toBe('m1');
                (0, testing_1.expect)(anchors['Review B: prompt diff']).toBe('m1');
                (0, testing_1.expect)(anchors['Review D']).toBe('u2');
                (0, testing_1.expect)(anchors['No source']).toBe('m3'); // no source: the latest reply
                // "yes" answers the question at the end of the previous reply, which the curator now sees.
                curatorReply = '{"add":[],"remove":[]}';
                return [4 /*yield*/, $.turn.start({ turnId: 't3', text: 'yes' })];
            case 14:
                _k.sent();
                return [4 /*yield*/, $.turn.complete({ turnId: 't3', answer: 'Posted.', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 15:
                _k.sent();
                (0, testing_1.expect)(curatorPrompts.at(-1)).toContain("End of the assistant's previous reply (the latest user prompt answers it):\nA. … [Q1] Post A as PR comments?");
                // Each pin goes to the curator with the sentence it came from, not only its short title.
                (0, testing_1.expect)(curatorPrompts.at(-1)).toContain('Decide: post A as PR comments (stated as: "[Q1] Post A as PR comments?")');
                (0, testing_1.expect)(curatorPrompts.at(-1)).toContain('Review B: prompt diff (stated as: "B. Prompt diff v14 to v17.")');
                // Subagent turns are ignored.
                curatorReply = '{"add":[{"kind":"decision","text":"should not appear"}],"remove":[]}';
                return [4 /*yield*/, $.turn.complete({ turnId: 't2', agentId: 'a1', answer: 'x', durationMs: 1, isAborted: false, reason: 'answer' })
                    // Merge: the PR pin goes.
                ];
            case 16:
                _k.sent();
                // Merge: the PR pin goes.
                prState = 'MERGED';
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', command: 'gh pr merge 42 --squash' })];
            case 17:
                _k.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
            case 18:
                ui = _k.sent();
                _f = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Open PRs' })];
            case 19:
                _f.apply(void 0, [_k.sent()]).toBeUndefined();
                _g = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'should not appear' })];
            case 20:
                _g.apply(void 0, [_k.sent()]).toBeUndefined();
                _h = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Open items' })];
            case 21:
                _h.apply(void 0, [_k.sent()]).toBeDefined();
                return [4 /*yield*/, ui.unmount()];
            case 22:
                _k.sent();
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('review rounds: highest open severity, fixes, re-review passes, review before PR moves onto it', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var URL, extracted, curator, curatorPrompt, status, _a, _b, shown, id, _c, f, _d, _e, _f;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                URL = 'https://github.com/acme/app/pull/9';
                extracted = '{"findings":[]}';
                curator = '{"add":[],"remove":[],"fixed":[]}';
                curatorPrompt = '';
                on('clock.now', function () { return ({ value: 3000 }); });
                on('session.id', function () { return ({ value: 's1' }); });
                fakeStore(on);
                on('ui.open', function () { return ({ value: { isPlaced: true } }); });
                on('session.messages', function () { return ({ value: [{ role: 'assistant', text: 'done', toolUses: [], uuid: 'm1' }] }); });
                on('process.run', function (_$, e) {
                    return e.argv[0] === 'git'
                        ? { value: { exitCode: 0, stderr: '', stdout: 'feat/x\n' } }
                        : { value: { exitCode: 0, stderr: '', stdout: JSON.stringify({ number: 9, title: 'Feat X', state: 'OPEN', url: URL, headRefName: 'feat/x' }) } };
                });
                on('model.complete', function (_$, e) {
                    var _a;
                    if ((_a = e.system) === null || _a === void 0 ? void 0 : _a.startsWith('You read the report'))
                        return { value: { isAnswered: true, text: extracted, usage: usage } };
                    curatorPrompt = e.prompt;
                    return { value: { isAnswered: true, text: curator, usage: usage } };
                });
                on('turn.start', function (_$, e) { return ({ turnId: e.turnId }); });
                on('turn.complete', function (_$, e) { return ({ text: e.answer }); });
                on('tool.call', function (_$, e) { return ({ result: {}, text: e.tool === 'Bash' ? "Created ".concat(URL) : 'report…' }); });
                status = function () { return __awaiter(void 0, void 0, void 0, function () {
                    var ui, texts;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
                            case 1:
                                ui = _a.sent();
                                return [4 /*yield*/, ui.findAll({ type: 'Text' })];
                            case 2:
                                texts = (_a.sent()).map(function (one) { var _a, _b; return String((_b = (_a = one.props.children) !== null && _a !== void 0 ? _a : one.text) !== null && _b !== void 0 ? _b : ''); });
                                return [4 /*yield*/, ui.unmount()];
                            case 3:
                                _a.sent();
                                return [2 /*return*/, texts.join(' | ')];
                        }
                    });
                }); };
                return [4 /*yield*/, $.command.run(run('pin-auto', 'on'))
                    // Round 1, before any PR: a review pin for the branch. Two reviewers in one turn merge.
                ];
            case 1:
                _h.sent();
                // Round 1, before any PR: a review pin for the branch. Two reviewers in one turn merge.
                return [4 /*yield*/, $.turn.start({ turnId: 't1', text: 'review it with a subagent' })];
            case 2:
                // Round 1, before any PR: a review pin for the branch. Two reviewers in one turn merge.
                _h.sent();
                extracted = '{"findings":[{"title":"Race in cache","severity":"high"},{"title":"Naming","severity":"low"}]}';
                return [4 /*yield*/, $.tool.call({ tool: 'Agent', description: 'Code review', prompt: 'review the diff' })];
            case 3:
                _h.sent();
                extracted = '{"findings":[{"title":"SQL injection","severity":"critical"}]}';
                return [4 /*yield*/, $.tool.call({ tool: 'Agent', description: 'Security review', prompt: 'review security' })];
            case 4:
                _h.sent();
                _a = testing_1.expect;
                return [4 /*yield*/, status()];
            case 5:
                _a.apply(void 0, [_h.sent()]).toContain('In review');
                _b = testing_1.expect;
                return [4 /*yield*/, status()];
            case 6:
                _b.apply(void 0, [_h.sent()]).toContain('round 1 · 🔴 highest: critical · 3/3 open');
                // The PR is created: the review moves onto its pin.
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', command: 'gh pr create --fill' })];
            case 7:
                // The PR is created: the review moves onto its pin.
                _h.sent();
                return [4 /*yield*/, status()];
            case 8:
                shown = _h.sent();
                (0, testing_1.expect)(shown).toContain('Open PR');
                (0, testing_1.expect)(shown).not.toContain('In review');
                (0, testing_1.expect)(shown).toContain('round 1 · 🔴 highest: critical');
                // Fixes land: the curator marks the critical one fixed.
                return [4 /*yield*/, $.turn.complete({ turnId: 't1', answer: 'found 3', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 9:
                // Fixes land: the curator marks the critical one fixed.
                _h.sent();
                id = (_g = curatorPrompt.match(/- (f\S+) \[critical\]/)) === null || _g === void 0 ? void 0 : _g[1];
                (0, testing_1.expect)(id).toBeDefined();
                curator = "{\"add\":[],\"remove\":[],\"fixed\":[\"".concat(id, "\"]}");
                return [4 /*yield*/, $.turn.start({ turnId: 't2', text: 'fix them' })];
            case 10:
                _h.sent();
                return [4 /*yield*/, $.turn.complete({ turnId: 't2', answer: 'fixed the injection', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 11:
                _h.sent();
                _c = testing_1.expect;
                return [4 /*yield*/, status()];
            case 12:
                _c.apply(void 0, [_h.sent()]).toContain('round 1 · 🟠 highest: high · 2/3 open');
                // Round 2 via /code-review's ReportFindings, then its re-report with outcomes.
                curator = '{"add":[],"remove":[],"fixed":[]}';
                return [4 /*yield*/, $.turn.start({ turnId: 't3', text: 'review again' })];
            case 13:
                _h.sent();
                f = { file: 'a.ts', summary: 'Off by one', failure_scenario: 'x', severity: 'nit' };
                return [4 /*yield*/, $.tool.call({ tool: 'ReportFindings', findings: [f] })];
            case 14:
                _h.sent();
                _d = testing_1.expect;
                return [4 /*yield*/, status()];
            case 15:
                _d.apply(void 0, [_h.sent()]).toContain('round 2 · ⚪ highest: low · 1/1 open');
                return [4 /*yield*/, $.tool.call({ tool: 'ReportFindings', findings: [__assign(__assign({}, f), { outcome: 'fixed' })] })];
            case 16:
                _h.sent();
                _e = testing_1.expect;
                return [4 /*yield*/, status()];
            case 17:
                _e.apply(void 0, [_h.sent()]).toContain('✔ all 1 fixed · round 2');
                // Round 3 comes back clean.
                return [4 /*yield*/, $.turn.start({ turnId: 't4', text: 'final review' })];
            case 18:
                // Round 3 comes back clean.
                _h.sent();
                extracted = '{"findings":[]}';
                return [4 /*yield*/, $.tool.call({ tool: 'Agent', description: 'Code review', prompt: 'review the diff #9' })];
            case 19:
                _h.sent();
                _f = testing_1.expect;
                return [4 /*yield*/, status()];
            case 20:
                _f.apply(void 0, [_h.sent()]).toContain('✅ review passed · round 3');
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('a resumed conversation gets its saved pins and auto-pin back; /pin-clear all wipes every saved board', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var saved, data, ui, _a, _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                saved = {
                    board: [{ id: 'p1', kind: 'thread', text: 'A: canary step next', isMarkdown: false }],
                    autopin: true,
                    savedAt: 1,
                };
                data = fakeStore(on, { 'session:s1': saved, 'session:other': saved });
                on('clock.now', function () { return ({ value: 5000 }); });
                on('clock.every', function () { return ({ value: { cancel: function () { return undefined; } } }); });
                on('session.id', function () { return ({ value: 's1' }); });
                on('command.register', function () { return ({ value: undefined }); });
                on('ui.open', function () { return ({ value: { isPlaced: true } }); });
                on('ui.close', function () { return ({ value: undefined }); });
                on('session.start', function (_$, e) { return ({ cwd: e.cwd }); });
                return [4 /*yield*/, $.session.start({ cwd: '/tmp', surface: 'terminal', isInteractive: true })];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
            case 2:
                ui = _e.sent();
                _a = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'A: canary step next' })];
            case 3:
                _a.apply(void 0, [_e.sent()]).toBeDefined();
                _b = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Open items' })];
            case 4:
                _b.apply(void 0, [_e.sent()]).toBeDefined(); // saved as 'thread' before 0.12
                _c = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'auto-pin on' })];
            case 5:
                _c.apply(void 0, [_e.sent()]).toBeDefined();
                return [4 /*yield*/, ui.unmount()];
            case 6:
                _e.sent();
                _d = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-clear', 'all'))];
            case 7:
                _d.apply(void 0, [(_e.sent()).text]).toContain('2 conversation(s)');
                (0, testing_1.expect)(__spreadArray([], data.keys(), true)).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('/pin <words> and a selection both pin, and jump to, the exact older message', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var selection, data, found, _a, board;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                on('clock.now', function () { return ({ value: 7000 }); });
                on('session.id', function () { return ({ value: 's1' }); });
                data = fakeStore(on);
                on('ui.selection', function () { return ({ value: selection }); });
                on('ui.open', function () { return ({ value: { isPlaced: true } }); });
                on('model.complete', function (_$, e) { return ({ value: { isAnswered: true, text: "T:".concat(e.prompt.slice(0, 12)), usage: usage } }); });
                on('session.messages', function () { return ({
                    value: [
                        { role: 'assistant', text: 'The **canary rollout** goes to 5% first.', toolUses: [], uuid: 'old' },
                        { role: 'assistant', text: 'Unrelated later reply.', toolUses: [], uuid: 'new' },
                        { role: 'user', text: '/pin canary rollout', toolUses: [], uuid: 'cmd' },
                    ],
                }); });
                on('ui.scroll', function () { return ({ value: {} }); });
                return [4 /*yield*/, $.command.run(run('pin', 'canary rollout'))];
            case 1:
                found = _b.sent();
                (0, testing_1.expect)(found.text).toContain('the message matching "canary rollout"');
                _a = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin', 'no such words'))];
            case 2:
                _a.apply(void 0, [(_b.sent()).text]).toBe('No message contains: no such words');
                // Rendered selection (no ** marks) still finds its markdown source.
                selection = { text: 'canary rollout goes to 5%' };
                return [4 /*yield*/, $.command.run(run('pin'))
                    // What was saved for this conversation is the board as it stands.
                ];
            case 3:
                _b.sent();
                board = data.get('session:s1').board;
                (0, testing_1.expect)(board.map(function (one) { return one.anchor; })).toEqual(['old', 'old']);
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('/pin-find is fuzzy, ranks best match first and steps through matches', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, _b, _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                on('session.messages', function () { return ({
                    value: [
                        { role: 'assistant', text: 'We set up the canary deployment yesterday.', toolUses: [], uuid: 'a' },
                        { role: 'user', text: 'what about the rollout plan?', toolUses: [], uuid: 'b' },
                        { role: 'assistant', text: 'Canary rollout: 5% then 50%.', toolUses: [], uuid: 'c' },
                        { role: 'user', text: '/pin-find canary rolout', toolUses: [], uuid: 'cmd' },
                    ],
                }); });
                // "rolout" is a typo; with two words both must match, so only c.
                _a = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-find', 'canary rolout'))];
            case 1:
                // "rolout" is a typo; with two words both must match, so only c.
                _a.apply(void 0, [(_f.sent()).text]).toContain('match 1 of 1: Canary rollout');
                // "canery": one typo. Newest first, then stepping on, then wrapping round.
                _b = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-find', 'canery'))];
            case 2:
                // "canery": one typo. Newest first, then stepping on, then wrapping round.
                _b.apply(void 0, [(_f.sent()).text]).toContain('match 1 of 2: Canary rollout');
                _c = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-find', 'canery'))];
            case 3:
                _c.apply(void 0, [(_f.sent()).text]).toContain('match 2 of 2: We set up the canary');
                _d = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-find', 'canery'))];
            case 4:
                _d.apply(void 0, [(_f.sent()).text]).toContain('match 1 of 2');
                _e = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-find', 'kubernetes'))];
            case 5:
                _e.apply(void 0, [(_f.sent()).text]).toBe('No message matches: kubernetes');
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('after 5 idle minutes a recap tops the pane, remade when the running turn ends; /pin-note overrides; writing clears', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var now, ticks, prompts, tick, text, _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, ui, _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                now = 0;
                ticks = [];
                prompts = [];
                fakeStore(on);
                on('clock.now', function () { return ({ value: now }); });
                // The idle check fires only when the test says so; other timers never fire.
                on('clock.every', function (_$, e) {
                    return e.ms === 30000 ? new Promise(function (resolve) { return ticks.push(function () { return resolve({ value: undefined }); }); }) : new Promise(function () { return undefined; });
                });
                on('session.id', function () { return ({ value: 's1' }); });
                on('command.register', function () { return ({ value: undefined }); });
                on('ui.open', function () { return ({ value: { isPlaced: true } }); });
                on('session.start', function (_$, e) { return ({ cwd: e.cwd }); });
                on('turn.start', function (_$, e) { return ({ turnId: e.turnId }); });
                on('turn.complete', function (_$, e) { return ({ text: e.answer }); });
                on('prompt.submit', function (_$, e) { return ({ text: e.text }); });
                on('session.messages', function () { return ({
                    value: [
                        { role: 'user', text: 'run the migration', toolUses: [], uuid: 'u1' },
                        { role: 'assistant', text: 'Running the migration now', toolUses: [], uuid: 'm1' },
                    ],
                }); });
                on('model.complete', function (_$, e) {
                    prompts.push(e.prompt);
                    return {
                        value: {
                            isAnswered: true,
                            text: e.prompt.includes('STILL WORKING') ? 'Claude is still running the migration.' : 'The migration finished; next is the backfill.',
                            usage: usage,
                        },
                    };
                });
                tick = function () { return __awaiter(void 0, void 0, void 0, function () {
                    var pending;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                pending = ticks;
                                ticks = [];
                                pending.forEach(function (fire) { return fire(); });
                                return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 20); })];
                            case 1:
                                _a.sent();
                                return [2 /*return*/];
                        }
                    });
                }); };
                text = function (value) { return __awaiter(void 0, void 0, void 0, function () {
                    var ui, found;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
                            case 1:
                                ui = _a.sent();
                                return [4 /*yield*/, ui.find({ type: 'Text', text: value })];
                            case 2:
                                found = _a.sent();
                                return [4 /*yield*/, ui.unmount()];
                            case 3:
                                _a.sent();
                                return [2 /*return*/, found];
                        }
                    });
                }); };
                return [4 /*yield*/, $.session.start({ cwd: '/tmp', surface: 'terminal', isInteractive: true })];
            case 1:
                _o.sent();
                return [4 /*yield*/, $.turn.start({ turnId: 't1', text: 'run the migration' })];
            case 2:
                _o.sent();
                now = 4 * 60 * 1000;
                return [4 /*yield*/, tick()];
            case 3:
                _o.sent();
                (0, testing_1.expect)(prompts).toHaveLength(0); // not idle long enough
                now = 6 * 60 * 1000;
                return [4 /*yield*/, tick()];
            case 4:
                _o.sent();
                _a = testing_1.expect;
                return [4 /*yield*/, text('Claude is still running the migration.')];
            case 5:
                _a.apply(void 0, [_o.sent()]).toBeDefined();
                _b = testing_1.expect;
                return [4 /*yield*/, text('⏸ Where you left off')];
            case 6:
                _b.apply(void 0, [_o.sent()]).toBeDefined();
                return [4 /*yield*/, $.turn.complete({ turnId: 't1', answer: 'Done.', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 7:
                _o.sent();
                _c = testing_1.expect;
                return [4 /*yield*/, text('The migration finished; next is the backfill.')];
            case 8:
                _c.apply(void 0, [_o.sent()]).toBeDefined();
                _d = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-note', 'check prod logs before backfill'))];
            case 9:
                _d.apply(void 0, [(_o.sent()).text]).toContain('Note set');
                _e = testing_1.expect;
                return [4 /*yield*/, text('📝 Your note')];
            case 10:
                _e.apply(void 0, [_o.sent()]).toBeDefined();
                now = 20 * 60 * 1000;
                return [4 /*yield*/, tick()];
            case 11:
                _o.sent();
                _f = testing_1.expect;
                return [4 /*yield*/, text('check prod logs before backfill')];
            case 12:
                _f.apply(void 0, [_o.sent()]).toBeDefined(); // the idle recap leaves a note alone
                // /pin-note with no text writes the recap now, over the note; "clear" removes it.
                _g = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-note'))];
            case 13:
                // /pin-note with no text writes the recap now, over the note; "clear" removes it.
                _g.apply(void 0, [(_o.sent()).text]).toContain('Recap written');
                _h = testing_1.expect;
                return [4 /*yield*/, text('The migration finished; next is the backfill.')];
            case 14:
                _h.apply(void 0, [_o.sent()]).toBeDefined();
                _j = testing_1.expect;
                return [4 /*yield*/, $.command.run(run('pin-note', 'clear'))];
            case 15:
                _j.apply(void 0, [(_o.sent()).text]).toBe('Note cleared.');
                _k = testing_1.expect;
                return [4 /*yield*/, text('⏸ Where you left off')];
            case 16:
                _k.apply(void 0, [_o.sent()]).toBeUndefined();
                // The ✕ clear button removes it too.
                return [4 /*yield*/, $.command.run(run('pin-note', 'a note to clear'))];
            case 17:
                // The ✕ clear button removes it too.
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))];
            case 18:
                ui = _o.sent();
                return [4 /*yield*/, ui.press({ key: 'recap:clear' })];
            case 19:
                _o.sent();
                _l = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'a note to clear' })];
            case 20:
                _l.apply(void 0, [_o.sent()]).toBeUndefined();
                return [4 /*yield*/, ui.unmount()];
            case 21:
                _o.sent();
                return [4 /*yield*/, $.command.run(run('pin-note', 'check prod logs before backfill'))];
            case 22:
                _o.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'ok go' })];
            case 23:
                _o.sent();
                _m = testing_1.expect;
                return [4 /*yield*/, text('check prod logs before backfill')];
            case 24:
                _m.apply(void 0, [_o.sent()]).toBeUndefined();
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('a -p run or the SDK pins nothing, calls no model and saves nothing', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var data, modelCalls;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                data = fakeStore(on, {});
                modelCalls = 0;
                on('clock.now', function () { return ({ value: 5000 }); });
                on('clock.every', function () { return ({ value: { cancel: function () { return undefined; } } }); });
                on('session.id', function () { return ({ value: 'headless' }); });
                on('command.register', function () { return ({ value: undefined }); });
                on('model.complete', function () { return (modelCalls++, { value: { isAnswered: true, text: '{"add":[{"kind":"open","text":"x","source":"x"}]}', usage: usage } }); });
                on('session.start', function (_$, e) { return ({ cwd: e.cwd }); });
                on('turn.complete', function (_$, e) { return ({ text: e.answer }); });
                on('turn.start', function (_$, e) { return ({ turnId: e.turnId }); });
                return [4 /*yield*/, $.session.start({ cwd: '/tmp', surface: null, isInteractive: false })];
            case 1:
                _a.sent();
                return [4 /*yield*/, $.turn.start({ turnId: 't1', text: 'park this for later' })];
            case 2:
                _a.sent();
                return [4 /*yield*/, $.turn.complete({ turnId: 't1', answer: 'Noted.', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 3:
                _a.sent();
                (0, testing_1.expect)(modelCalls).toBe(0);
                (0, testing_1.expect)(__spreadArray([], data.keys(), true)).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
(0, testing_1.test)('items about a tracked PR show under it, newest 3, with the review report jump; the rest stay in their sections', function ($, on) { return __awaiter(void 0, void 0, void 0, function () {
    var URL, prState, curatorReply, curatorPrompts, data, ui, _a, _b, _c, _d, _e, _f, _g, _h, left;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                URL = 'https://github.com/acme/app/pull/42';
                prState = 'OPEN';
                curatorReply = '{"add":[],"remove":[]}';
                curatorPrompts = [];
                on('clock.now', function () { return ({ value: 1000 }); });
                on('session.id', function () { return ({ value: 's1' }); });
                data = fakeStore(on);
                on('ui.open', function () { return ({ value: { isPlaced: true } }); });
                on('ui.close', function () { return ({ value: undefined }); });
                on('process.run', function (_$, e) {
                    return e.argv[1] === 'pr'
                        ? { value: { exitCode: 0, stderr: '', stdout: JSON.stringify({ number: 42, title: 'Add flag', state: prState, url: URL, headRefName: 'flag' }) } }
                        : { value: { exitCode: 0, stderr: '', stdout: 'flag\n' } };
                });
                on('model.complete', function (_$, e) { return (curatorPrompts.push(e.prompt), { value: { isAnswered: true, text: curatorReply, usage: usage } }); });
                on('turn.start', function (_$, e) { return ({ turnId: e.turnId }); });
                on('session.messages', function () { return ({ value: [{ role: 'assistant', text: 'Round 1 found F1.', toolUses: [], uuid: 'm1' }] }); });
                on('turn.complete', function (_$, e) { return ({ text: e.answer }); });
                on('tool.call', function (_$, e) { return ({ result: {}, text: e.tool === 'Bash' && e.command.includes('create') ? "Created ".concat(URL) : 'ok' }); });
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', command: 'gh pr create --title "Add flag"' })];
            case 1:
                _j.sent();
                return [4 /*yield*/, $.tool.call({
                        tool: 'ReportFindings',
                        tool_use_id: 'rf1',
                        findings: [{ file: 'a.ts', summary: 'F1 injection', failure_scenario: 'x', severity: 'important' }],
                    })];
            case 2:
                _j.sent();
                curatorReply = JSON.stringify({
                    add: [
                        { kind: 'decision', text: 'Decide: how to fix F1', source: 'found F1', pr: 42 },
                        { kind: 'open', text: 'Answer comment 1', source: 'found F1', pr: '42' },
                        { kind: 'open', text: 'Answer comment 2', source: 'found F1', pr: 42 },
                        { kind: 'open', text: 'Answer comment 3', source: 'found F1', pr: 42 },
                        { kind: 'open', text: 'General thing', source: 'found F1' },
                        { kind: 'open', text: 'Unknown PR', source: 'found F1', pr: 99 },
                    ],
                    remove: [],
                });
                return [4 /*yield*/, $.turn.start({ turnId: 't1', text: 'review 42' })];
            case 3:
                _j.sent();
                return [4 /*yield*/, $.turn.complete({ turnId: 't1', answer: 'Round 1 found F1.', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 4:
                _j.sent();
                (0, testing_1.expect)(curatorPrompts.at(-1)).toContain('Tracked PRs:\n- #42 Add flag');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, PANE), { surface: 'terminal' }))
                    // Newest 3 under the PR; the oldest dropped.
                ];
            case 5:
                ui = _j.sent();
                // Newest 3 under the PR; the oldest dropped.
                _a = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: '• Answer comment 3' })];
            case 6:
                // Newest 3 under the PR; the oldest dropped.
                _a.apply(void 0, [_j.sent()]).toBeDefined();
                _b = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: '• Answer comment 1' })];
            case 7:
                _b.apply(void 0, [_j.sent()]).toBeDefined();
                _c = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: '❓ Decide: how to fix F1' })];
            case 8:
                _c.apply(void 0, [_j.sent()]).toBeUndefined();
                _d = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Needs decision' })];
            case 9:
                _d.apply(void 0, [_j.sent()]).toBeUndefined();
                // Not about a tracked PR: its usual section.
                _e = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Open items' })];
            case 10:
                // Not about a tracked PR: its usual section.
                _e.apply(void 0, [_j.sent()]).toBeDefined();
                _f = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'General thing' })];
            case 11:
                _f.apply(void 0, [_j.sent()]).toBeDefined();
                _g = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Text', text: 'Unknown PR' })];
            case 12:
                _g.apply(void 0, [_j.sent()]).toBeDefined();
                // The review status jumps to the round's report.
                _h = testing_1.expect;
                return [4 /*yield*/, ui.find({ type: 'Button', key: 'review:' + data.get('session:s1').board.find(function (p) { return p.kind === 'pr'; }).id })];
            case 13:
                // The review status jumps to the round's report.
                _h.apply(void 0, [_j.sent()]).toBeDefined();
                return [4 /*yield*/, ui.unmount()
                    // The curator sees which PR each item is about.
                ];
            case 14:
                _j.sent();
                // The curator sees which PR each item is about.
                curatorReply = '{"add":[],"remove":[]}';
                return [4 /*yield*/, $.turn.start({ turnId: 't2', text: 'ok' })];
            case 15:
                _j.sent();
                return [4 /*yield*/, $.turn.complete({ turnId: 't2', answer: 'ok', durationMs: 1, isAborted: false, reason: 'answer' })];
            case 16:
                _j.sent();
                (0, testing_1.expect)(curatorPrompts.at(-1)).toContain('[open] (PR #42) Answer comment 1');
                // Merged: the PR goes with its items; the general ones stay.
                prState = 'MERGED';
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', command: 'gh pr merge 42 --squash' })];
            case 17:
                _j.sent();
                left = data.get('session:s1').board.map(function (p) { return p.text; });
                (0, testing_1.expect)(left).toEqual(['General thing', 'Unknown PR']);
                return [2 /*return*/];
        }
    });
}); });
