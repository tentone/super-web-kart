import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

/**
 * Utils to load files and resources
 */
export class LoaderUtils {
    /**
     * Load a GLTF file.
     * 
     * @param url - URL to load
     * @returns Loaded object.
     */
    public static async loadGLTF(url: string): Promise<any> {
        return new Promise((resolve, reject) => {
            const loader = new GLTFLoader();
            loader.load(url, function ( gltf ) {
                resolve(gltf);
            }, undefined, function (error) {
                reject(error);
            });
        });
    }
}