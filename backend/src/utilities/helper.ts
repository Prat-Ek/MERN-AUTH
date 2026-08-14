import { appConfig } from "../config/config";

export const mapImageForDb = (file:Express.Multer.File,dirPath="") => {
    const base = (appConfig.assetsUrl ?? "").replace(/\/+$/, "");
    const dir = dirPath.replace(/^\/+|\/+$/g, "");
    return {
        name:file.filename,
            path:file.path,
        size:file.size,
            type:file.mimetype,
        url:`${base}${dir ? `/${dir}` : ""}/${file.filename}`
    }

}