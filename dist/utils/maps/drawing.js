import { tokenHex as P } from "./colors.js";
const O = { Point: "point", LineString: "linestring", Polygon: "polygon" }, W = ["selectionPoint", "midPoint", "closingPoint", "snappingPoint", "coordinatePoint", "editedPoint", "currentlyDrawing"];
async function b(C, u, n) {
  const [r, { TerraDrawMapLibreGLAdapter: y }] = await Promise.all([import("terra-draw"), import("terra-draw-maplibre-gl-adapter")]), o = P("ink", u), l = P("accent", u), a = P("surface", u), m = {
    point: { feature: { draggable: !0 } },
    linestring: { feature: { draggable: !0, coordinates: { midpoints: !0, draggable: !0, deletable: !0 } } },
    polygon: { feature: { draggable: !0, coordinates: { midpoints: !0, draggable: !0, deletable: !0 } } },
    rectangle: { feature: { draggable: !0, coordinates: { resizable: "opposite" } } }
  }, e = new r.TerraDraw({
    adapter: new y({ map: C }),
    modes: [
      new r.TerraDrawPointMode({ styles: { pointColor: o, pointOutlineColor: a, pointWidth: 7, pointOutlineWidth: 2 } }),
      new r.TerraDrawLineStringMode({ styles: { lineStringColor: o, lineStringWidth: 2, closingPointColor: a, closingPointOutlineColor: o, closingPointWidth: 5, closingPointOutlineWidth: 2 } }),
      new r.TerraDrawPolygonMode({
        styles: { fillColor: o, fillOpacity: 0.08, outlineColor: o, outlineWidth: 2, closingPointColor: a, closingPointOutlineColor: o, closingPointWidth: 5, closingPointOutlineWidth: 2 }
      }),
      new r.TerraDrawRectangleMode({ styles: { fillColor: o, fillOpacity: 0.08, outlineColor: o, outlineWidth: 2 }, drawInteraction: "click-move-or-drag" }),
      new r.TerraDrawSelectMode({
        flags: m,
        styles: {
          selectedPointColor: l,
          selectedPointOutlineColor: a,
          selectedPointWidth: 7,
          selectedLineStringColor: l,
          selectedLineStringWidth: 3,
          selectedPolygonColor: l,
          selectedPolygonFillOpacity: 0.12,
          selectedPolygonOutlineColor: l,
          selectedPolygonOutlineWidth: 2,
          selectionPointColor: a,
          selectionPointOutlineColor: l,
          selectionPointWidth: 5,
          selectionPointOutlineWidth: 2,
          midPointColor: a,
          midPointOutlineColor: l,
          midPointWidth: 4,
          midPointOutlineWidth: 1
        }
      })
    ]
  }), d = () => e.getSnapshot().filter((t) => !W.some((s) => t.properties[s])), f = () => d()[0]?.geometry;
  function p(t) {
    if (!n.editable) return e.setMode("static");
    e.setMode("select"), e.selectFeature(t);
  }
  e.on("finish", (t, s) => {
    if (s.action === "draw") {
      const c = d().find((i) => i.id === t);
      if (!c) return;
      const g = d().filter((i) => i.id !== t).map((i) => i.id);
      g.length && e.removeFeatures(g), p(t), n.onIdle?.(), n.onChange(c.geometry, "draw");
    } else
      n.onChange(f(), "edit");
  }), e.start(), e.setMode("static");
  function h(t, s) {
    if (e.clear(), !t) return e.setMode("static");
    const c = s ?? O[t.type], g = { type: "Feature", geometry: t, properties: { mode: c } }, [i] = e.addFeatures([g]);
    if (!i?.valid) return e.setMode("static");
    const w = d()[0];
    w && p(w.id);
  }
  return {
    start(t) {
      e.setMode(t);
    },
    cancel() {
      const t = f();
      e.setMode("static"), t && h(t), n.onIdle?.();
    },
    show: h,
    clear() {
      e.clear(), e.setMode("static"), n.onChange(void 0, "edit");
    },
    destroy() {
      e.enabled && e.stop();
    }
  };
}
export {
  b as createDrawing
};
