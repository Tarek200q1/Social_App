
import { IReact } from "../../Common/Interfaces/react.interface";
import { ReactModel } from "../Models";
import { BaseRepository } from "./base.repository";

export class ReactRepository extends BaseRepository<IReact> {
    constructor() {
        super(ReactModel);
    }

}
