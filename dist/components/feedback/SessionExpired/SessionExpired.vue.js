import { defineComponent as b, ref as $, watch as y, openBlock as r, createElementBlock as g, Fragment as C, createVNode as l, withCtx as i, createBlock as L, createTextVNode as o, toDisplayString as a, createCommentVNode as u, normalizeClass as w, unref as O, createElementVNode as d } from "vue";
import { container as A } from "../../../utils/classes.js";
import m from "../../actions/Button/Button.vue.js";
import I from "../../overlays/Modal/Modal.vue.js";
import c from "../Alert/Alert.vue.js";
const B = {
  key: 0,
  class: "mt-2 font-bold"
}, x = { class: "mt-3 flex flex-wrap gap-3" }, S = /* @__PURE__ */ b({
  __name: "SessionExpired",
  props: {
    open: { type: Boolean },
    title: {},
    message: {},
    signInAgainLabel: {},
    signOutLabel: {},
    closeLabel: {},
    failure: {},
    working: { type: Boolean }
  },
  emits: ["signInAgain", "signOut"],
  setup(e) {
    const k = e, s = $(!1);
    y(
      () => k.open,
      (n) => {
        n || (s.value = !1);
      }
    );
    function v(n) {
      n || (s.value = !0);
    }
    return (n, t) => (r(), g(C, null, [
      l(I, {
        open: e.open && !s.value,
        title: e.title,
        description: e.message,
        "close-label": e.closeLabel,
        size: "sm",
        "onUpdate:open": v
      }, {
        footer: i(() => [
          l(m, {
            variant: "secondary",
            onClick: t[0] || (t[0] = (f) => n.$emit("signOut"))
          }, {
            default: i(() => [
              o(a(e.signOutLabel), 1)
            ]),
            _: 1
          }),
          l(m, {
            variant: "primary",
            loading: e.working,
            onClick: t[1] || (t[1] = (f) => n.$emit("signInAgain"))
          }, {
            default: i(() => [
              o(a(e.signInAgainLabel), 1)
            ]),
            _: 1
          }, 8, ["loading"])
        ]),
        default: i(() => [
          e.failure ? (r(), L(c, {
            key: 0,
            tone: "danger"
          }, {
            default: i(() => [
              o(a(e.failure), 1)
            ]),
            _: 1
          })) : u("", !0)
        ]),
        _: 1
      }, 8, ["open", "title", "description", "close-label"]),
      e.open && s.value ? (r(), g("div", {
        key: 0,
        class: w([O(A), "pt-4"]),
        "data-testid": "session-expired"
      }, [
        l(c, {
          tone: "warning",
          title: e.title
        }, {
          default: i(() => [
            d("p", null, a(e.message), 1),
            e.failure ? (r(), g("p", B, a(e.failure), 1)) : u("", !0),
            d("div", x, [
              l(m, {
                variant: "primary",
                size: "sm",
                loading: e.working,
                onClick: t[2] || (t[2] = (f) => n.$emit("signInAgain"))
              }, {
                default: i(() => [
                  o(a(e.signInAgainLabel), 1)
                ]),
                _: 1
              }, 8, ["loading"]),
              l(m, {
                size: "sm",
                onClick: t[3] || (t[3] = (f) => n.$emit("signOut"))
              }, {
                default: i(() => [
                  o(a(e.signOutLabel), 1)
                ]),
                _: 1
              })
            ])
          ]),
          _: 1
        }, 8, ["title"])
      ], 2)) : u("", !0)
    ], 64));
  }
});
export {
  S as default
};
