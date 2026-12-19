import { Component, type ReactNode } from 'react'

type Props = { onError(): void; children: ReactNode }

// If a 3D scene throws (lost context, driver bug), drop it quietly: the page
// keeps its 2D version and the rest of the site carries on.
export default class SceneBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
