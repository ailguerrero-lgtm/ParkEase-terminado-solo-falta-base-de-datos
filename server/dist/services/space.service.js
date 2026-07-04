"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpaceService = void 0;
class SpaceService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async list() {
        return this.repository.listSpaces();
    }
}
exports.SpaceService = SpaceService;
