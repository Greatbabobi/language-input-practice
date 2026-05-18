import { mount } from "@vue/test-utils";
import App from "../App.vue";

describe("app shell smoke test", () => {
  it("renders the corpus practice product name", () => {
    const wrapper = mount(App);
    expect(wrapper.text()).toContain("IELTS 语料练习");
  });
});
