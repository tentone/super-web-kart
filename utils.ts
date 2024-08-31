import { Box3, Object3D } from "three";

export class Utils {

    /**
     * Calculates a bounding box for an object considering all its children.
     *
     * Includes booth the object and all of its children, the box is adjusted to world space coordinates.
     *
     * @param object - Root object to calculate box.
     * @returns Bounding box of the object considering all of its children.
     */
    public static calculateBoundingBox(object: Object3D): Box3
    {
        var box = null;

        object.traverse(function(children: any)
        {
            var boundingBox = null;

            // Mesh, Points, Lines
            if (children.geometry !== undefined)
            {
                children.geometry.computeBoundingBox();
                boundingBox = children.geometry.boundingBox.clone();
                boundingBox.applyMatrix4(children.matrixWorld);

                children.geometry.computeBoundingBox();
                boundingBox = children.geometry.boundingBox;
            }

            // Update bouding box size
            if (boundingBox !== null)
            {
                // First box
                if (box === null)
                {
                    box = boundingBox;
                }
                // Ajust box size to contain new box
                else
                {
                    if (boundingBox.min.x < box.min.x) {box.min.x = boundingBox.min.x;}
                    if (boundingBox.max.x > box.max.x) {box.max.x = boundingBox.max.x;}
                    if (boundingBox.min.y < box.min.y) {box.min.y = boundingBox.min.y;}
                    if (boundingBox.max.y > box.max.y) {box.max.y = boundingBox.max.y;}
                    if (boundingBox.min.z < box.min.z) {box.min.z = boundingBox.min.z;}
                    if (boundingBox.max.z > box.max.z) {box.max.z = boundingBox.max.z;}
                }
            }
        });

        return box;
    };
}
