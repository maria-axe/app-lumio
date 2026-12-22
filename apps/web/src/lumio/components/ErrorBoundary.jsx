import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  handleReset() {
    this.props.onReset?.();
    this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 h-full p-6 text-center"
        >
          <div
            className="w-12 h-12 rounded-2xl border-2 border-duo-red dark:border-red-500 bg-duo-red/10 flex items-center justify-center text-duo-red dark:text-red-400 text-xl font-extrabold"
            aria-hidden="true"
          >
            !
          </div>
          <h3 className="font-extrabold text-base">Não foi possível abrir este quadro</h3>
          <p className="text-xs font-semibold text-duo-text/60 dark:text-duo-text-dark/60 max-w-sm">
            Tente novamente. Se o problema continuar, volte aos quadros.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="btn-3d rounded-2xl border-2 border-duo-border dark:border-duo-border-dark bg-white dark:bg-duo-bg-dark px-4 py-2.5 text-xs font-extrabold uppercase tracking-wide hover:border-duo-blue hover:text-duo-blue"
          >
            Tentar novamente
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
