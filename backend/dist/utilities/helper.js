"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapImageForDb = void 0;
const config_1 = require("../config/config");
const mapImageForDb = (file, dirPath = "") => {
    const base = (config_1.appConfig.assetsUrl ?? "").replace(/\/+$/, "");
    const dir = dirPath.replace(/^\/+|\/+$/g, "");
    return {
        name: file.filename,
        path: file.path,
        size: file.size,
        type: file.mimetype,
        url: `${base}${dir ? `/${dir}` : ""}/${file.filename}`
    };
};
exports.mapImageForDb = mapImageForDb;
//# sourceMappingURL=helper.js.map