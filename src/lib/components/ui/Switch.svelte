<script lang="ts">
	type Props = {
		title: string;
		label: string;
		checked: boolean;
		classes?: string;
		color?: string;
	};

	let { title, label, checked = $bindable(false), classes = '', color = '' }: Props = $props();
</script>

<div class="inline-flex items-center gap-3">
	<label class="relative inline-flex cursor-pointer">
		<input
			type="checkbox"
			role="switch"
			aria-label={title}
			{title}
			bind:checked
			class="peer sr-only"
		/>
		<span
			aria-hidden="true"
			class="{classes} relative h-6 w-12 shrink-0 rounded-full transition-colors
           peer-checked:bg-primary peer-disabled:opacity-50 after:absolute
           after:top-0.5 after:left-0.5 after:h-5 after:w-5
           after:rounded-full after:bg-content
           after:transition-transform
           peer-checked:after:translate-x-6
           peer-checked:hover:bg-primary-hover
		   {color !== '' ? color : 'bg-base-200 hover:bg-base-100'}"
		></span>
	</label>
	<span>{label}</span>
</div>
