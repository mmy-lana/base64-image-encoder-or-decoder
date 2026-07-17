<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    type?: 'button' | 'submit' | 'reset';
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    onclick?: (e: MouseEvent) => void;
    class?: string;
    children?: Snippet;
  }

  let {
    type = 'button',
    variant = 'primary',
    size = 'md',
    disabled = false,
    onclick,
    class: className = '',
    children
  }: Props = $props();

  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]';
  
  const variants = {
    primary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs shadow-indigo-600/10',
    secondary: 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700/60',
    ghost: 'hover:bg-neutral-900 text-neutral-400 hover:text-neutral-100',
    danger: 'bg-rose-600 hover:bg-rose-500 text-white'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base'
  };
</script>

<button
  {type}
  {disabled}
  class="{baseStyles} {variants[variant]} {sizes[size]} {className}"
  {onclick}
>
  {#if children}
    {@render children()}
  {/if}
</button>