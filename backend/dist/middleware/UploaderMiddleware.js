"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const Uploader = (dir = "/") => {
    const myStorage = multer_1.default.diskStorage({
        destination: (req, file, cb) => {
            // const filePath = process.cwd()+"/public/uploads/"
            const filePath = path_1.default.join(process.cwd(), "public", "uploads", dir);
            if (!fs_1.default.existsSync(filePath)) {
                fs_1.default.mkdirSync(filePath, { recursive: true });
            }
            cb(null, filePath);
        },
        filename: (req, file, cb) => {
            // file exists
            const filename = Date.now() + "-" + file.originalname;
            cb(null, filename);
        },
    });
    return (0, multer_1.default)({
        storage: myStorage,
        limits: {
            fileSize: 3 * 1024 * 1024,
        },
        fileFilter: (req, file, cb) => {
            const ext = file.originalname.split(".").pop();
            if ([
                "jpg",
                "png",
                "gif",
                "jpeg",
                "bmp",
                "svg",
                "webp",
                "pdf",
                "doc",
                "docx",
                "json",
                "csv",
            ].includes(ext?.toLowerCase())) {
                cb(null, true);
            }
            else {
                cb(new Error("File format not supported"));
            }
        },
    });
};
exports.default = Uploader;
//# sourceMappingURL=UploaderMiddleware.js.map