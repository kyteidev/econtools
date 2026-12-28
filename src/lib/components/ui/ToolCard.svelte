<script lang="ts">
	let { icon: Icon, title, description, page } = $props();
</script>

<a
	class="flex h-32 w-96 items-center space-y-4 space-x-8 rounded-xl bg-gray-800 p-4 text-left align-middle transition duration-200 ease-in-out hover:bg-gray-700"
	href={page}
>
	<Icon size="72" class="m-0 mr-4" />
	<div>
		<h3 class="text-4xl">{title}</h3>
		<p class="text-gray-400">{description}</p>
	</div>
</a>
