/*
 *  m_collision.ts
 *  tmp3d
 *
 *  Created by Emre Akı on 2022-10-07.
 *
 *  SYNOPSIS:
 *      Routines for detecting various collisions in 2-D and 3-D.
 */

(function (): void
{

    const { M_Falmeq } = __import__M_Math();

    const { M_Cross2, M_Sub2 } = __import__M_Vec2();

    const {
        M_Add3,
        M_DistToPlane3,
        M_Scale3,
        M_Sub3,
    } = __import__M_Vec3();

    const M_IR_INTERSECTING    = 0x0 as const;
    const M_IR_PARALLEL        = 0x1 as const;
    const M_IR_DEGENERATE      = 0x2 as const;
    const M_IR_NONINTERSECTING = 0x3 as const;

    //
    // M_LineVsLine2
    // 2-D line intersection.
    //
    // A non-zero return value indicates
    //   - 0x1: The lines are parallel to one another
    //   - 0x2: The two lines are collinear
    //   - 0x3: The line segments are not intersecting
    //
    function
    M_LineVsLine2
    ( a: vec2_t, b: vec2_t,
      c: vec2_t, d: vec2_t,
      out: vec2_t,
      segment?: 1 ): M_IR
    {
        const u = M_Sub2(b, a), v = M_Sub2(d, c);
        const c_a = M_Sub2(c, a);
        const denom = M_Cross2(u, v);
        const denom_ = 1 / denom;
        const nonzeroDenom = !M_Falmeq(denom, 0);
        const numerT = M_Cross2(c_a, v);
        const t = numerT * denom_;

        if (segment)
        {
            const numerQ = M_Cross2(c_a, u);
            const nonzeroNumer = !(M_Falmeq(numerQ, 0) && M_Falmeq(numerT, 0));

            if (!(nonzeroNumer || nonzeroDenom)) return M_IR_DEGENERATE;
            if (!nonzeroDenom) return M_IR_PARALLEL;

            const q = numerQ * denom_;

            if (!(0 <= t && t <= 1 && 0 <= q && q <= 1))
                return M_IR_NONINTERSECTING;

            // TODO: might as well compare intersection points reconstructed
            // through both `t` and `q` paths to reject" false positives caused
            // by floating-point round-off errors
        }
        else if (!nonzeroDenom)
        {
            return M_IR_PARALLEL;
        }

        out[0] = t * u[0] + a[0];
        out[1] = t * u[1] + a[1];

        return M_IR_INTERSECTING;
    }

    function
    M_TimeBeforePlaneCollision3
    ( lineSrc: vec3_t, lineDest: vec3_t,
      planeRef: vec3_t, planeNormal: vec3_t ): number | undefined
    {
        const distToPlaneSrc = M_DistToPlane3(lineSrc, planeRef, planeNormal);
        const distToPlaneDest = M_DistToPlane3(lineDest, planeRef, planeNormal);
        /* if both ends of the line segment are on the same side of the plane,
         * then they do not intersect--return immediately
         */
        if (distToPlaneSrc >= 0 && distToPlaneDest >= 0 ||
            distToPlaneSrc < 0 && distToPlaneDest < 0)
            return;
        const absDistToPlaneSrc = Math.abs(distToPlaneSrc);
        const absDistToPlaneDest = Math.abs(distToPlaneDest);

        // how far we should walk along the line segment, from its start, before
        // we get to the intersection with the plane
        return absDistToPlaneSrc / (absDistToPlaneSrc + absDistToPlaneDest);
    }

    function
    M_LineSegmentVsPlaneCollision3
    ( lineSrc: vec3_t, lineDest: vec3_t,
      planeRef: vec3_t, planeNormal: vec3_t ): vec3_t | undefined
    {
        const scale = M_TimeBeforePlaneCollision3(lineSrc, lineDest,
                                                  planeRef, planeNormal);
        if (scale === undefined) return; // early return if there's no collision

        return M_Add3(lineSrc, M_Scale3(M_Sub3(lineDest, lineSrc), scale));
    }

    function
    M_BoundingBoxVsBoundingBoxCollision3
    ( aabb0: aabb3_t,
      aabb1: aabb3_t ): boolean
    {
        return aabb0[0] + aabb0[3] > aabb1[0] &&
               aabb1[0] + aabb1[3] >= aabb0[0] &&
               aabb0[1] + aabb0[4] > aabb1[1] &&
               aabb1[1] + aabb1[4] >= aabb0[1] &&
               aabb0[2] + aabb0[5] > aabb1[2] &&
               aabb1[2] + aabb1[5] >= aabb0[2];
    }

    window.__import__M_Collision = function ()
    {
        return {
            M_LineVsLine2,
            M_TimeBeforePlaneCollision3,
            M_LineSegmentVsPlaneCollision3,
            M_BoundingBoxVsBoundingBoxCollision3,
        };
    };
})();
